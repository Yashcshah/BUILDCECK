import { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';
import { useProjects } from '@/src/hooks/useProjects';
import { Project, ProjectStatus, TradeType, BuildStage } from '@/src/types';

const TRADES: { value: TradeType; label: string }[] = [
  { value: 'framing', label: 'Framing' },
  { value: 'waterproofing', label: 'Waterproofing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'slab', label: 'Slab' },
  { value: 'other', label: 'Other' },
];

const STAGES: { value: BuildStage; label: string }[] = [
  { value: 'pre-slab', label: 'Pre-Slab' },
  { value: 'frame', label: 'Frame' },
  { value: 'lockup', label: 'Lock-Up' },
  { value: 'fitout', label: 'Fit-Out' },
  { value: 'practical', label: 'Practical' },
];

const STATUS_FILTERS: { value: ProjectStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Done' },
];

const STATUS_STYLE: Record<ProjectStatus, { bg: string; text: string; label: string }> = {
  active: { bg: '#DCFCE7', text: '#15803D', label: 'Active' },
  pending: { bg: '#FEF9C3', text: '#A16207', label: 'Pending' },
  completed: { bg: '#F3F4F6', text: '#6B7280', label: 'Done' },
};

export default function ProjectsScreen() {
  const router = useRouter();
  const { projects, isLoading, createProject } = useProjects();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [showModal, setShowModal] = useState(false);

  // New project form state
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [trade, setTrade] = useState<TradeType>('framing');
  const [stage, setStage] = useState<BuildStage>('frame');
  const [saving, setSaving] = useState(false);

  const filtered = projects.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.address.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleCreate = async () => {
    if (!name.trim() || !address.trim()) {
      Alert.alert('Missing fields', 'Project name and address are required.');
      return;
    }
    setSaving(true);
    const result = await createProject({ name: name.trim(), address: address.trim(), trade, build_stage: stage });
    setSaving(false);
    if (result) {
      setShowModal(false);
      setName('');
      setAddress('');
      setTrade('framing');
      setStage('frame');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Projects</Text>
        <Pressable style={styles.addBtn} onPress={() => setShowModal(true)}>
          <IconSymbol name="plus" size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <IconSymbol name="magnifyingglass" size={16} color={Colors.light.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search projects…"
          placeholderTextColor={Colors.light.muted}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <IconSymbol name="xmark.circle.fill" size={16} color={Colors.light.muted} />
          </Pressable>
        )}
      </View>

      {/* Status filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {STATUS_FILTERS.map((f) => (
          <Pressable
            key={f.value}
            style={[styles.filterChip, statusFilter === f.value && styles.filterChipActive]}
            onPress={() => setStatusFilter(f.value)}>
            <Text
              style={[
                styles.filterChipText,
                statusFilter === f.value && styles.filterChipTextActive,
              ]}>
              {f.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Project list */}
      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <Text style={styles.emptyText}>Loading…</Text>
        ) : filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <IconSymbol name="folder.fill" size={40} color={Colors.light.border} />
            <Text style={styles.emptyText}>
              {search ? 'No projects match your search.' : 'No projects yet. Tap + to create one.'}
            </Text>
          </View>
        ) : (
          filtered.map((p) => {
            const s = STATUS_STYLE[p.status];
            return (
              <Pressable
                key={p.id}
                style={styles.card}
                onPress={() => router.push(`/inspection/project?id=${p.id}` as `/${string}`)}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardName} numberOfLines={1}>{p.name}</Text>
                    <Text style={styles.cardAddr} numberOfLines={1}>{p.address}</Text>
                  </View>
                  <View style={[styles.statusTag, { backgroundColor: s.bg }]}>
                    <Text style={[styles.statusText, { color: s.text }]}>{s.label}</Text>
                  </View>
                </View>
                <View style={styles.cardMeta}>
                  <Text style={styles.metaText}>
                    {p.trade.charAt(0).toUpperCase() + p.trade.slice(1)} ·{' '}
                    {p.build_stage.replace('-', ' ')}
                  </Text>
                  <Text style={styles.metaText}>
                    {p.inspection_count} inspection{p.inspection_count !== 1 ? 's' : ''}
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}
        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      {/* New Project Modal */}
      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>New Project</Text>
            <Pressable onPress={() => setShowModal(false)}>
              <IconSymbol name="xmark" size={20} color={Colors.light.hero} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
            <Text style={styles.fieldLabel}>Project Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 12 Oak Street Reno"
              placeholderTextColor={Colors.light.muted}
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.fieldLabel}>Site Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 12 Oak Street, Brisbane QLD 4000"
              placeholderTextColor={Colors.light.muted}
              value={address}
              onChangeText={setAddress}
            />

            <Text style={styles.fieldLabel}>Trade</Text>
            <View style={styles.chipGrid}>
              {TRADES.map((t) => (
                <Pressable
                  key={t.value}
                  style={[styles.chip, trade === t.value && styles.chipActive]}
                  onPress={() => setTrade(t.value)}>
                  <Text style={[styles.chipText, trade === t.value && styles.chipTextActive]}>
                    {t.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>Build Stage</Text>
            <View style={styles.chipGrid}>
              {STAGES.map((s) => (
                <Pressable
                  key={s.value}
                  style={[styles.chip, stage === s.value && styles.chipActive]}
                  onPress={() => setStage(s.value)}>
                  <Text style={[styles.chipText, stage === s.value && styles.chipTextActive]}>
                    {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              style={[styles.createBtn, saving && { opacity: 0.6 }]}
              onPress={handleCreate}
              disabled={saving}>
              <Text style={styles.createBtnText}>{saving ? 'Creating…' : 'Create Project'}</Text>
            </Pressable>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerTitle: { fontFamily: Fonts.sansBold, fontSize: 26, color: Colors.light.hero },
  addBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.light.text,
  },
  filterRow: { paddingHorizontal: Spacing.lg, gap: Spacing.sm, paddingBottom: Spacing.sm },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  filterChipActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  filterChipText: { fontFamily: Fonts.sansMedium, fontSize: 13, color: Colors.light.muted },
  filterChipTextActive: { color: '#FFFFFF' },
  list: { flex: 1, paddingTop: Spacing.sm },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  cardName: { fontFamily: Fonts.sansSemiBold, fontSize: 14, color: Colors.light.hero },
  cardAddr: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted, marginTop: 2 },
  statusTag: { borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontFamily: Fonts.sansMedium, fontSize: 11 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  metaText: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted },
  emptyCard: { alignItems: 'center', padding: Spacing.xl, gap: Spacing.md },
  emptyText: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.light.muted,
    textAlign: 'center',
  },
  // Modal
  modalSafe: { flex: 1, backgroundColor: Colors.light.background },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  modalTitle: { fontFamily: Fonts.sansBold, fontSize: 18, color: Colors.light.hero },
  modalScroll: { padding: Spacing.lg },
  fieldLabel: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.light.hero,
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  input: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    fontFamily: Fonts.sans,
    fontSize: 14,
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.light.surface,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  chipActive: { backgroundColor: Colors.light.primary, borderColor: Colors.light.primary },
  chipText: { fontFamily: Fonts.sansMedium, fontSize: 13, color: Colors.light.muted },
  chipTextActive: { color: '#FFFFFF' },
  createBtn: {
    backgroundColor: Colors.light.primary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
    ...Shadow.primary,
  },
  createBtnText: { fontFamily: Fonts.sansBold, fontSize: 16, color: '#FFFFFF' },
});
