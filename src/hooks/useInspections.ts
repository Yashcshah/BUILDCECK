import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/src/lib/supabase';
import { Inspection, Defect, Clause, InspectionWithProject } from '@/src/types';
import { useAuthStore } from '@/src/store/authStore';
import { enqueue, isOnline } from '@/src/lib/offline-queue';

export function useInspections(projectId?: string) {
  const { user } = useAuthStore();
  const [inspections, setInspections] = useState<InspectionWithProject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    let query = supabase
      .from('inspections')
      .select('*, project:projects(*)')
      .eq('org_id', user.org_id)
      .order('created_at', { ascending: false });

    if (projectId) query = query.eq('project_id', projectId);

    const { data, error: err } = await query;
    if (err) setError(err.message);
    else setInspections((data ?? []) as InspectionWithProject[]);
    setIsLoading(false);
  }, [user, projectId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const createInspection = async (input: {
    project_id: string;
    trade: Inspection['trade'];
    build_stage: Inspection['build_stage'];
  }): Promise<Inspection | null> => {
    if (!user) return null;

    const payload = {
      ...input,
      org_id: user.org_id,
      inspector_id: user.id,
      status: 'in_progress' as const,
      is_synced: false,
      local_id: `local_${Date.now()}`,
      started_at: new Date().toISOString(),
    };

    const online = await isOnline();

    if (online) {
      const { data, error: err } = await supabase
        .from('inspections')
        .insert({ ...payload, is_synced: true })
        .select()
        .single();
      if (err) { setError(err.message); return null; }
      await fetch();
      return data as Inspection;
    } else {
      // Save to offline queue and return local object
      await enqueue('create_inspection', payload as Record<string, unknown>);
      const local: Inspection = { ...payload, id: payload.local_id!, created_at: payload.started_at! };
      setInspections((prev) => [{ ...local } as InspectionWithProject, ...prev]);
      return local;
    }
  };

  const completeInspection = async (inspectionId: string) => {
    const completed_at = new Date().toISOString();
    const online = await isOnline();

    if (online) {
      await supabase
        .from('inspections')
        .update({ status: 'completed', completed_at })
        .eq('id', inspectionId);
    } else {
      await enqueue('update_inspection', { id: inspectionId, status: 'completed', completed_at });
    }
    await fetch();
  };

  return { inspections, isLoading, error, refetch: fetch, createInspection, completeInspection };
}

export function useDefects(inspectionId: string) {
  const [defects, setDefects] = useState<Defect[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetch = useCallback(async () => {
    const { data } = await supabase
      .from('defects')
      .select('*')
      .eq('inspection_id', inspectionId)
      .order('created_at', { ascending: false });
    setDefects((data ?? []) as Defect[]);
    setIsLoading(false);
  }, [inspectionId]);

  useEffect(() => { fetch(); }, [fetch]);

  const createDefect = async (input: {
    title: string;
    description: string;
    location: string;
    severity: Defect['severity'];
  }): Promise<Defect | null> => {
    const payload = {
      ...input,
      inspection_id: inspectionId,
      status: 'open' as const,
      is_synced: false,
      local_id: `local_${Date.now()}`,
    };

    const online = await isOnline();

    if (online) {
      const { data, error } = await supabase
        .from('defects')
        .insert({ ...payload, is_synced: true })
        .select()
        .single();
      if (error) return null;
      await fetch();
      return data as Defect;
    } else {
      await enqueue('create_defect', payload as Record<string, unknown>);
      const local: Defect = {
        ...payload,
        id: payload.local_id!,
        created_at: new Date().toISOString(),
      };
      setDefects((prev) => [local, ...prev]);
      return local;
    }
  };

  return { defects, isLoading, refetch: fetch, createDefect };
}

export function useClauses(trade: Inspection['trade'], buildStage: Inspection['build_stage']) {
  const [clauses, setClauses] = useState<Clause[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('clauses')
      .select('*')
      .eq('trade', trade)
      .eq('build_stage', buildStage)
      .then(({ data }) => {
        setClauses((data ?? []) as Clause[]);
        setIsLoading(false);
      });
  }, [trade, buildStage]);

  return { clauses, isLoading };
}
