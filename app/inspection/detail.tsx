import { useState, useCallback } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';
import { useDefects } from '@/src/hooks/useInspections';
import { useInspections } from '@/src/hooks/useInspections';
import { Defect } from '@/src/types';

const SEVERITY_STYLE = {
  critical: { bg: '#FEE2E2', text: '#DC2626', label: 'Critical', dot: Colors.light.error },
  medium: { bg: '#FEF9C3', text: '#A16207', label: 'Medium', dot: Colors.light.warning },
  low: { bg: '#F3F4F6', text: '#6B7280', label: 'Low', dot: '#9CA3AF' },
};

const STATUS_STYLE = {
  open: { bg: '#FEE2E2', text: '#DC2626', label: 'Open' },
  assigned: { bg: '#DBEAFE', text: '#1D4ED8', label: 'Assigned' },
  resolved: { bg: '#DCFCE7', text: '#15803D', label: 'Resolved' },
};

function DefectCard({ defect }: { defect: Defect }) {
  const sev = SEVERITY_STYLE[defect.severity];
  const stat = STATUS_STYLE[defect.status];

  return (
    <View style={styles.defectCard}>
      <View style={styles.defectHeader}>
        <View style={[styles.severityDot, { backgroundColor: sev.dot }]} />
        <Text style={styles.defectTitle} numberOfLines={1}>
          {defect.title}
        </Text>
        <View style={[styles.statusTag, { backgroundColor: stat.bg }]}>
          <Text style={[styles.statusTagText, { color: stat.text }]}>{stat.label}</Text>
        </View>
      </View>
      <Text style={styles.defectDesc} numberOfLines={2}>
        {defect.description}
      </Text>
      <View style={styles.defectMeta}>
        <View style={[styles.severityTag, { backgroundColor: sev.bg }]}>
          <Text style={[styles.severityTagText, { color: sev.text }]}>{sev.label}</Text>
        </View>
        <Text style={styles.defectLocation}>{defect.location}</Text>
        {!defect.is_synced && (
          <View style={styles.offlinePill}>
            <Text style={styles.offlinePillText}>Offline</Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function InspectionDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { defects, isLoading, refetch } = useDefects(id ?? '');
  const { inspections, completeInspection } = useInspections();
  const [refreshing, setRefreshing] = useState(false);
  const [completing, setCompleting] = useState(false);

  const inspection = inspections.find((i) => i.id === id);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const handleComplete = () => {
    if (!id) return;
    Alert.alert(
      'Complete Inspection',
      `You have ${defects.length} defect${defects.length !== 1 ? 's' : ''} recorded. Mark this inspection as complete?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            setCompleting(true);
            await completeInspection(id);
            setCompleting(false);
            router.back();
          },
        },
      ]
    );
  };

  const openCount = defects.filter((d) => d.status === 'open').length;
  const criticalCount = defects.filter((d) => d.severity === 'critical').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <IconSymbol name="chevron.left" size={18} color="#FFFFFF" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {inspection?.project?.name ?? 'Inspection'}
          </Text>
          <Text style={styles.headerSub}>
            {inspection
              ? `${inspection.trade.charAt(0).toUpperCase() + inspection.trade.slice(1)} · ${inspection.build_stage.replace('-', ' ')}`
              : 'Loading…'}
          </Text>
        </View>
        {inspection?.status !== 'completed' && (
          <Pressable
            style={[styles.completeBtn, completing && { opacity: 0.6 }]}
            onPress={handleComplete}
            disabled={completing}>
            <Text style={styles.completeBtnText}>{completing ? '…' : 'Complete'}</Text>
          </Pressable>
        )}
      </View>

      {/* Summary bar */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{defects.length}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: Colors.light.error }]}>{openCount}</Text>
          <Text style={styles.summaryLabel}>Open</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, criticalCount > 0 && { color: Colors.light.error }]}>
            {criticalCount}
          </Text>
          <Text style={styles.summaryLabel}>Critical</Text>
        </View>
      </View>

      {/* Defects list */}
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Defects</Text>
          {inspection?.status !== 'completed' && (
            <Pressable
              style={styles.addBtn}
              onPress={() => router.push(`/inspection/add-defect?inspectionId=${id}` as `/${string}`)}>
              <IconSymbol name="plus" size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Add Defect</Text>
            </Pressable>
          )}
        </View>

        {isLoading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Loading defects…</Text>
          </View>
        ) : defects.length === 0 ? (
          <View style={styles.empty}>
            <IconSymbol name="checkmark.circle.fill" size={48} color={Colors.light.success} />
            <Text style={styles.emptyTitle}>No defects recorded</Text>
            <Text style={styles.emptyText}>Tap Add Defect to log any issues found.</Text>
          </View>
        ) : (
          defects.map((d) => <DefectCard key={d.id} defect={d} />)
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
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
  headerSub: { fontFamily: Fonts.sans, fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  completeBtn: {
    backgroundColor: Colors.light.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  completeBtnText: { fontFamily: Fonts.sansBold, fontSize: 13, color: '#FFFFFF' },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: Spacing.lg,
    marginTop: -Spacing.sm,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    ...Shadow.md,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontFamily: Fonts.sansBold, fontSize: 24, color: Colors.light.hero },
  summaryLabel: { fontFamily: Fonts.sans, fontSize: 11, color: Colors.light.muted, marginTop: 2 },
  summaryDivider: { width: 1, backgroundColor: Colors.light.border },
  scroll: { flex: 1, marginTop: Spacing.md },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  listTitle: { fontFamily: Fonts.sansBold, fontSize: 17, color: Colors.light.hero },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.light.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  addBtnText: { fontFamily: Fonts.sansSemiBold, fontSize: 13, color: '#FFFFFF' },
  defectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  defectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  severityDot: { width: 8, height: 8, borderRadius: 4 },
  defectTitle: {
    flex: 1,
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: Colors.light.hero,
  },
  statusTag: { borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 2 },
  statusTagText: { fontFamily: Fonts.sansMedium, fontSize: 11 },
  defectDesc: { fontFamily: Fonts.sans, fontSize: 13, color: Colors.light.text, lineHeight: 18 },
  defectMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  severityTag: { borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 2 },
  severityTagText: { fontFamily: Fonts.sansMedium, fontSize: 11 },
  defectLocation: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted, flex: 1 },
  offlinePill: {
    backgroundColor: '#FEF3C7',
    borderRadius: Radius.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  offlinePillText: { fontFamily: Fonts.sansMedium, fontSize: 10, color: '#92400E' },
  empty: { alignItems: 'center', paddingVertical: Spacing.xxl, gap: Spacing.md },
  emptyTitle: { fontFamily: Fonts.sansBold, fontSize: 16, color: Colors.light.hero },
  emptyText: { fontFamily: Fonts.sans, fontSize: 14, color: Colors.light.muted, textAlign: 'center' },
});
