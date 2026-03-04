import { useState, useEffect } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';
import { useInspections } from '@/src/hooks/useInspections';
import { supabase } from '@/src/lib/supabase';
import { Project, InspectionWithProject } from '@/src/types';

const STATUS_STYLE = {
  draft: { bg: '#F3F4F6', text: '#6B7280', label: 'Draft' },
  in_progress: { bg: '#DBEAFE', text: '#1D4ED8', label: 'In Progress' },
  completed: { bg: '#DCFCE7', text: '#15803D', label: 'Completed' },
};

export default function ProjectDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  const { inspections, isLoading: inspLoading, createInspection } = useInspections(id);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        setProject(data as Project);
        setLoading(false);
      });
  }, [id]);

  const handleNewInspection = async () => {
    if (!project) return;
    const insp = await createInspection({
      project_id: project.id,
      trade: project.trade,
      build_stage: project.build_stage,
    });
    if (insp) {
      router.push(`/inspection/detail?id=${insp.id}` as `/${string}`);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Loading project…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!project) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Project not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const statusColors = {
    active: { bg: '#DCFCE7', text: '#15803D', label: 'Active' },
    pending: { bg: '#FEF9C3', text: '#A16207', label: 'Pending' },
    completed: { bg: '#F3F4F6', text: '#6B7280', label: 'Done' },
  };
  const ps = statusColors[project.status];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={18} color="#FFFFFF" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>{project.name}</Text>
          <Text style={styles.headerAddr} numberOfLines={1}>{project.address}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: ps.bg }]}>
          <Text style={[styles.statusText, { color: ps.text }]}>{ps.label}</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Project info card */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <IconSymbol name="wrench.fill" size={16} color={Colors.light.primary} />
            <Text style={styles.infoLabel}>Trade</Text>
            <Text style={styles.infoValue}>
              {project.trade.charAt(0).toUpperCase() + project.trade.slice(1)}
            </Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <IconSymbol name="checklist" size={16} color={Colors.light.primary} />
            <Text style={styles.infoLabel}>Build Stage</Text>
            <Text style={styles.infoValue}>{project.build_stage.replace('-', ' ')}</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <IconSymbol name="calendar" size={16} color={Colors.light.primary} />
            <Text style={styles.infoLabel}>Created</Text>
            <Text style={styles.infoValue}>
              {new Date(project.created_at).toLocaleDateString('en-AU', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </Text>
          </View>
        </View>

        {/* New inspection button */}
        <Pressable style={styles.newInspBtn} onPress={handleNewInspection}>
          <IconSymbol name="camera.fill" size={18} color="#FFFFFF" />
          <Text style={styles.newInspText}>Start New Inspection</Text>
        </Pressable>

        {/* Inspections list */}
        <Text style={styles.sectionTitle}>Inspections</Text>
        {inspLoading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Loading inspections…</Text>
          </View>
        ) : inspections.length === 0 ? (
          <View style={styles.empty}>
            <IconSymbol name="camera.fill" size={36} color={Colors.light.border} />
            <Text style={styles.emptyText}>No inspections yet. Start one above.</Text>
          </View>
        ) : (
          inspections.map((insp: InspectionWithProject) => {
            const is = STATUS_STYLE[insp.status];
            return (
              <Pressable
                key={insp.id}
                style={styles.inspCard}
                onPress={() =>
                  router.push(`/inspection/detail?id=${insp.id}` as `/${string}`)
                }>
                <View style={styles.inspCardLeft}>
                  <Text style={styles.inspTrade}>
                    {insp.trade.charAt(0).toUpperCase() + insp.trade.slice(1)} ·{' '}
                    {insp.build_stage.replace('-', ' ')}
                  </Text>
                  <Text style={styles.inspDate}>
                    {new Date(insp.created_at).toLocaleDateString('en-AU', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Text>
                  {!insp.is_synced && (
                    <View style={styles.offlinePill}>
                      <Text style={styles.offlinePillText}>Offline</Text>
                    </View>
                  )}
                </View>
                <View style={[styles.inspStatus, { backgroundColor: is.bg }]}>
                  <Text style={[styles.inspStatusText, { color: is.text }]}>{is.label}</Text>
                </View>
                <IconSymbol name="chevron.right" size={14} color={Colors.light.muted} />
              </Pressable>
            );
          })
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontFamily: Fonts.sans, fontSize: 14, color: Colors.light.muted },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.light.hero,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontFamily: Fonts.sansBold, fontSize: 16, color: '#FFFFFF' },
  headerAddr: { fontFamily: Fonts.sans, fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  statusBadge: { borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontFamily: Fonts.sansMedium, fontSize: 12 },
  scroll: { flex: 1 },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    ...Shadow.sm,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  infoDivider: { height: 1, backgroundColor: Colors.light.border },
  infoLabel: { fontFamily: Fonts.sans, fontSize: 13, color: Colors.light.muted, flex: 1 },
  infoValue: { fontFamily: Fonts.sansSemiBold, fontSize: 13, color: Colors.light.hero },
  newInspBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.light.primary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    ...Shadow.primary,
  },
  newInspText: { fontFamily: Fonts.sansBold, fontSize: 15, color: '#FFFFFF' },
  sectionTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.light.hero,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  empty: { alignItems: 'center', gap: Spacing.md, padding: Spacing.xl },
  emptyText: { fontFamily: Fonts.sans, fontSize: 14, color: Colors.light.muted, textAlign: 'center' },
  inspCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  inspCardLeft: { flex: 1 },
  inspTrade: { fontFamily: Fonts.sansSemiBold, fontSize: 14, color: Colors.light.hero },
  inspDate: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted, marginTop: 2 },
  inspStatus: { borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  inspStatusText: { fontFamily: Fonts.sansMedium, fontSize: 11 },
  offlinePill: {
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: '#FEF3C7',
    borderRadius: Radius.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  offlinePillText: { fontFamily: Fonts.sansMedium, fontSize: 10, color: '#92400E' },
});
