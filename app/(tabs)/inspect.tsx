import { useState, useEffect } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';
import { useProjects } from '@/src/hooks/useProjects';
import { useInspections } from '@/src/hooks/useInspections';
import { isOnline } from '@/src/lib/offline-queue';
import { TradeType, BuildStage, ProjectSummary } from '@/src/types';

const TRADES: { value: TradeType; label: string; icon: string }[] = [
  { value: 'framing', label: 'Framing', icon: 'hammer.fill' },
  { value: 'waterproofing', label: 'Waterproofing', icon: 'drop.fill' },
  { value: 'electrical', label: 'Electrical', icon: 'bolt.fill' },
  { value: 'plumbing', label: 'Plumbing', icon: 'wrench.fill' },
  { value: 'slab', label: 'Slab', icon: 'square.fill' },
  { value: 'other', label: 'Other', icon: 'ellipsis.circle.fill' },
];

const STAGES: { value: BuildStage; label: string; step: number }[] = [
  { value: 'pre-slab', label: 'Pre-Slab', step: 1 },
  { value: 'frame', label: 'Frame', step: 2 },
  { value: 'lockup', label: 'Lock-Up', step: 3 },
  { value: 'fitout', label: 'Fit-Out', step: 4 },
  { value: 'practical', label: 'Practical', step: 5 },
];

export default function InspectScreen() {
  const router = useRouter();
  const { projects, isLoading: projectsLoading } = useProjects();
  const { createInspection } = useInspections();

  const [online, setOnline] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectSummary | null>(null);
  const [trade, setTrade] = useState<TradeType>('framing');
  const [stage, setStage] = useState<BuildStage>('frame');
  const [starting, setStarting] = useState(false);

  const activeProjects = projects.filter((p) => p.status === 'active');

  useEffect(() => {
    isOnline().then(setOnline);
  }, []);

  const handleStart = async () => {
    if (!selectedProject) {
      Alert.alert('Select Project', 'Please select a project before starting an inspection.');
      return;
    }
    setStarting(true);
    const inspection = await createInspection({
      project_id: selectedProject.id,
      trade,
      build_stage: stage,
    });
    setStarting(false);

    if (inspection) {
      router.push(`/inspection/detail?id=${inspection.id}` as `/${string}`);
    } else {
      Alert.alert('Error', 'Could not start inspection. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>New Inspection</Text>
          <Text style={styles.subtitle}>Select a project and configure the inspection details.</Text>
        </View>

        {/* Offline banner */}
        {!online && (
          <View style={styles.offlineBanner}>
            <IconSymbol name="wifi.slash" size={14} color="#92400E" />
            <Text style={styles.offlineText}>Offline — inspection will sync when connected</Text>
          </View>
        )}

        {/* Project selector */}
        <Text style={styles.sectionLabel}>Project *</Text>
        {projectsLoading ? (
          <View style={styles.loadingCard}>
            <Text style={styles.mutedText}>Loading projects…</Text>
          </View>
        ) : activeProjects.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.mutedText}>No active projects. Create one in Projects tab.</Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.projectScroll}>
            {activeProjects.map((p) => (
              <Pressable
                key={p.id}
                style={[
                  styles.projectCard,
                  selectedProject?.id === p.id && styles.projectCardSelected,
                ]}
                onPress={() => setSelectedProject(p)}>
                <Text
                  style={[
                    styles.projectCardName,
                    selectedProject?.id === p.id && styles.projectCardNameSelected,
                  ]}
                  numberOfLines={2}>
                  {p.name}
                </Text>
                <Text
                  style={[
                    styles.projectCardAddr,
                    selectedProject?.id === p.id && styles.projectCardAddrSelected,
                  ]}
                  numberOfLines={1}>
                  {p.address}
                </Text>
                {selectedProject?.id === p.id && (
                  <View style={styles.selectedTick}>
                    <IconSymbol name="checkmark.circle.fill" size={16} color="#FFFFFF" />
                  </View>
                )}
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Trade selector */}
        <Text style={styles.sectionLabel}>Trade</Text>
        <View style={styles.chipGrid}>
          {TRADES.map((t) => (
            <Pressable
              key={t.value}
              style={[styles.tradeChip, trade === t.value && styles.tradeChipActive]}
              onPress={() => setTrade(t.value)}>
              <IconSymbol
                name={t.icon as Parameters<typeof IconSymbol>[0]['name']}
                size={18}
                color={trade === t.value ? '#FFFFFF' : Colors.light.primary}
              />
              <Text style={[styles.tradeLabel, trade === t.value && styles.tradeLabelActive]}>
                {t.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Build stage stepper */}
        <Text style={styles.sectionLabel}>Build Stage</Text>
        <View style={styles.stageRow}>
          {STAGES.map((s, idx) => {
            const active = stage === s.value;
            const done = STAGES.findIndex((x) => x.value === stage) > idx;
            return (
              <Pressable
                key={s.value}
                style={styles.stageStep}
                onPress={() => setStage(s.value)}>
                <View
                  style={[
                    styles.stageCircle,
                    active && styles.stageCircleActive,
                    done && styles.stageCircleDone,
                  ]}>
                  <Text
                    style={[
                      styles.stageNum,
                      (active || done) && styles.stageNumActive,
                    ]}>
                    {done ? '✓' : s.step}
                  </Text>
                </View>
                <Text style={[styles.stageLabel, active && styles.stageLabelActive]}>
                  {s.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* NCC checklist preview */}
        <View style={styles.nccPreview}>
          <IconSymbol name="checklist" size={18} color={Colors.light.primary} />
          <Text style={styles.nccText}>
            NCC clauses for{' '}
            <Text style={{ fontFamily: Fonts.sansBold }}>
              {TRADES.find((t2) => t2.value === trade)?.label} ·{' '}
              {STAGES.find((s2) => s2.value === stage)?.label}
            </Text>{' '}
            will be loaded automatically.
          </Text>
        </View>

        {/* Start button */}
        <Pressable
          style={[
            styles.startBtn,
            (!selectedProject || starting) && styles.startBtnDisabled,
          ]}
          onPress={handleStart}
          disabled={!selectedProject || starting}>
          <IconSymbol name="camera.fill" size={20} color="#FFFFFF" />
          <Text style={styles.startBtnText}>
            {starting ? 'Starting…' : 'Start Inspection'}
          </Text>
        </Pressable>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  scroll: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  title: { fontFamily: Fonts.sansBold, fontSize: 26, color: Colors.light.hero },
  subtitle: { fontFamily: Fonts.sans, fontSize: 14, color: Colors.light.muted, marginTop: 4 },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#FEF3C7',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
  },
  offlineText: { fontFamily: Fonts.sansMedium, fontSize: 13, color: '#92400E' },
  sectionLabel: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.light.hero,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  loadingCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  emptyCard: {
    marginHorizontal: Spacing.lg,
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  mutedText: { fontFamily: Fonts.sans, fontSize: 13, color: Colors.light.muted },
  projectScroll: { paddingHorizontal: Spacing.lg, gap: Spacing.sm },
  projectCard: {
    width: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.light.border,
    ...Shadow.sm,
  },
  projectCardSelected: { borderColor: Colors.light.primary, backgroundColor: Colors.light.primary },
  projectCardName: { fontFamily: Fonts.sansSemiBold, fontSize: 13, color: Colors.light.hero },
  projectCardNameSelected: { color: '#FFFFFF' },
  projectCardAddr: { fontFamily: Fonts.sans, fontSize: 11, color: Colors.light.muted, marginTop: 4 },
  projectCardAddrSelected: { color: 'rgba(255,255,255,0.8)' },
  selectedTick: { position: 'absolute', top: 8, right: 8 },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  tradeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    borderRadius: Radius.full,
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  tradeChipActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  tradeLabel: { fontFamily: Fonts.sansMedium, fontSize: 13, color: Colors.light.hero },
  tradeLabelActive: { color: '#FFFFFF' },
  stageRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    justifyContent: 'space-between',
  },
  stageStep: { alignItems: 'center', gap: 4, flex: 1 },
  stageCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.surface,
    borderWidth: 2,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageCircleActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  stageCircleDone: { backgroundColor: Colors.light.success, borderColor: Colors.light.success },
  stageNum: { fontFamily: Fonts.sansBold, fontSize: 13, color: Colors.light.muted },
  stageNumActive: { color: '#FFFFFF' },
  stageLabel: { fontFamily: Fonts.sans, fontSize: 10, color: Colors.light.muted, textAlign: 'center' },
  stageLabelActive: { color: Colors.light.primary, fontFamily: Fonts.sansSemiBold },
  nccPreview: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    backgroundColor: '#FFF7ED',
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  nccText: { fontFamily: Fonts.sans, fontSize: 13, color: '#92400E', flex: 1 },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.light.primary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    ...Shadow.primary,
  },
  startBtnDisabled: { opacity: 0.5 },
  startBtnText: { fontFamily: Fonts.sansBold, fontSize: 16, color: '#FFFFFF' },
});
