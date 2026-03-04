import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { OfflineOperation, OfflineOperationType } from '@/src/types';
import { supabase } from './supabase';

const QUEUE_KEY = '@buildcheck/offline_queue';

// ─── Queue Management ─────────────────────────────────────────────────────────

export async function getQueue(): Promise<OfflineOperation[]> {
  try {
    const raw = await AsyncStorage.getItem(QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function enqueue(
  type: OfflineOperationType,
  payload: Record<string, unknown>
): Promise<OfflineOperation> {
  const op: OfflineOperation = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    type,
    payload,
    created_at: new Date().toISOString(),
    retries: 0,
  };
  const queue = await getQueue();
  queue.push(op);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  return op;
}

async function removeFromQueue(id: string): Promise<void> {
  const queue = await getQueue();
  const updated = queue.filter((op) => op.id !== id);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(updated));
}

async function incrementRetry(id: string): Promise<void> {
  const queue = await getQueue();
  const updated = queue.map((op) => (op.id === id ? { ...op, retries: op.retries + 1 } : op));
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(updated));
}

// ─── Sync ─────────────────────────────────────────────────────────────────────

export async function syncQueue(): Promise<{ synced: number; failed: number }> {
  const state = await Network.getNetworkStateAsync();
  if (!state.isConnected || !state.isInternetReachable) {
    return { synced: 0, failed: 0 };
  }

  const queue = await getQueue();
  let synced = 0;
  let failed = 0;

  for (const op of queue) {
    if (op.retries >= 3) {
      // Give up after 3 retries — leave in queue for manual review
      failed++;
      continue;
    }

    try {
      await processOperation(op);
      await removeFromQueue(op.id);
      synced++;
    } catch {
      await incrementRetry(op.id);
      failed++;
    }
  }

  return { synced, failed };
}

async function processOperation(op: OfflineOperation): Promise<void> {
  switch (op.type) {
    case 'create_inspection': {
      const { local_id, ...data } = op.payload as Record<string, unknown>;
      const { error } = await supabase.from('inspections').insert(data);
      if (error) throw error;
      break;
    }
    case 'update_inspection': {
      const { id, ...data } = op.payload as Record<string, unknown>;
      const { error } = await supabase.from('inspections').update(data).eq('id', id);
      if (error) throw error;
      break;
    }
    case 'create_defect': {
      const { local_id, ...data } = op.payload as Record<string, unknown>;
      const { error } = await supabase.from('defects').insert(data);
      if (error) throw error;
      break;
    }
    case 'update_defect': {
      const { id, ...data } = op.payload as Record<string, unknown>;
      const { error } = await supabase.from('defects').update(data).eq('id', id);
      if (error) throw error;
      break;
    }
    case 'upload_photo': {
      // Photo upload handled separately via Supabase Storage
      break;
    }
  }
}

// ─── Online Check ─────────────────────────────────────────────────────────────

export async function isOnline(): Promise<boolean> {
  const state = await Network.getNetworkStateAsync();
  return !!(state.isConnected && state.isInternetReachable);
}
