import { useState, useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';
import { useInspections } from '@/src/hooks/useInspections';
import { supabase } from '@/src/lib/supabase';
import { Report, InspectionWithProject } from '@/src/types';

type ReportWithInspection = Report & { inspection?: InspectionWithProject };

function ScoreRing({ score }: { score: number }) {
  const size = 64;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const color =
    score >= 80 ? Colors.light.success : score >= 60 ? Colors.light.warning : Colors.light.error;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {/* SVG-like circle drawn with border trick */}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: Colors.light.border,
          alignItems: 'center',
          justifyContent: 'center',
          position: 'absolute',
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: stroke,
          borderColor: color,
          borderRightColor: score < 25 ? Colors.light.border : color,
          borderBottomColor: score < 50 ? Colors.light.border : color,
          borderLeftColor: score < 75 ? Colors.light.border : color,
          transform: [{ rotate: '-90deg' }],
        }}
      />
      <Text style={{ fontFamily: Fonts.sansBold, fontSize: 14, color }}>{score}%</Text>
    </View>
  );
}

export default function ReportsScreen() {
  const router = useRouter();
  const { inspections, isLoading } = useInspections();
  const [reports, setReports] = useState<ReportWithInspection[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);

  const completed = inspections.filter((i) => i.status === 'completed');

  useEffect(() => {
    if (!completed.length) {
      setLoadingReports(false);
      return;
    }
    const ids = completed.map((i) => i.id);
    supabase
      .from('reports')
      .select('*')
      .in('inspection_id', ids)
      .order('generated_at', { ascending: false })
      .then(({ data }) => {
        const withInspection: ReportWithInspection[] = (data ?? []).map((r) => ({
          ...(r as Report),
          inspection: completed.find((i) => i.id === r.inspection_id),
        }));
        setReports(withInspection);
        setLoadingReports(false);
      });
  }, [inspections]);

  const loading = isLoading || loadingReports;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Reports</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Loading…</Text>
          </View>
        ) : completed.length === 0 ? (
          <View style={styles.empty}>
            <IconSymbol name="doc.text.fill" size={48} color={Colors.light.border} />
            <Text style={styles.emptyTitle}>No completed inspections yet</Text>
            <Text style={styles.emptyText}>
              Complete an inspection to generate a compliance report.
            </Text>
          </View>
        ) : (
          <>
            {/* Reports with scores */}
            {reports.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>Compliance Reports</Text>
                {reports.map((r) => (
                  <View key={r.id} style={styles.reportCard}>
                    <ScoreRing score={r.compliance_score} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reportProject} numberOfLines={1}>
                        {r.inspection?.project?.name ?? 'Unknown Project'}
                      </Text>
                      <Text style={styles.reportMeta}>
                        {r.passed_checks}/{r.total_checks} checks passed
                      </Text>
                      <Text style={styles.reportDate}>
                        {new Date(r.generated_at).toLocaleDateString('en-AU', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </Text>
                    </View>
                    {r.pdf_url ? (
                      <Pressable style={styles.pdfBtn}>
                        <IconSymbol name="arrow.down.circle.fill" size={20} color={Colors.light.primary} />
                        <Text style={styles.pdfBtnText}>PDF</Text>
                      </Pressable>
                    ) : (
                      <View style={styles.pdfPlaceholder}>
                        <Text style={styles.pdfPlaceholderText}>Generating…</Text>
                      </View>
                    )}
                  </View>
                ))}
              </>
            )}

            {/* Completed inspections without reports yet */}
            <Text style={styles.sectionLabel}>Completed Inspections</Text>
            {completed.map((insp) => (
              <Pressable
                key={insp.id}
                style={styles.inspCard}
                onPress={() => router.push(`/inspection/detail?id=${insp.id}` as `/${string}`)}>
                <View style={styles.inspIcon}>
                  <IconSymbol name="checkmark.circle.fill" size={24} color={Colors.light.success} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inspProject} numberOfLines={1}>
                    {insp.project?.name ?? 'Unknown Project'}
                  </Text>
                  <Text style={styles.inspMeta}>
                    {insp.trade.charAt(0).toUpperCase() + insp.trade.slice(1)} ·{' '}
                    {insp.build_stage.replace('-', ' ')}
                  </Text>
                  {insp.completed_at && (
                    <Text style={styles.inspDate}>
                      Completed{' '}
                      {new Date(insp.completed_at).toLocaleDateString('en-AU', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>
                  )}
                </View>
                <IconSymbol name="chevron.right" size={16} color={Colors.light.muted} />
              </Pressable>
            ))}
          </>
        )}
        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  title: { fontFamily: Fonts.sansBold, fontSize: 26, color: Colors.light.hero },
  scroll: { flex: 1 },
  sectionLabel: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.light.muted,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  emptyTitle: { fontFamily: Fonts.sansBold, fontSize: 16, color: Colors.light.hero },
  emptyText: { fontFamily: Fonts.sans, fontSize: 14, color: Colors.light.muted, textAlign: 'center' },
  reportCard: {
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
  reportProject: { fontFamily: Fonts.sansSemiBold, fontSize: 14, color: Colors.light.hero },
  reportMeta: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted, marginTop: 2 },
  reportDate: { fontFamily: Fonts.sans, fontSize: 11, color: Colors.light.muted, marginTop: 2 },
  pdfBtn: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
  },
  pdfBtnText: { fontFamily: Fonts.sansMedium, fontSize: 11, color: Colors.light.primary },
  pdfPlaceholder: { alignItems: 'center', paddingHorizontal: Spacing.sm },
  pdfPlaceholderText: { fontFamily: Fonts.sans, fontSize: 11, color: Colors.light.muted },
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
  inspIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inspProject: { fontFamily: Fonts.sansSemiBold, fontSize: 14, color: Colors.light.hero },
  inspMeta: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted, marginTop: 2 },
  inspDate: { fontFamily: Fonts.sans, fontSize: 11, color: Colors.light.muted, marginTop: 2 },
});
