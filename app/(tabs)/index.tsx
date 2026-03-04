import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';
import { useProjects } from '@/src/hooks/useProjects';
import { useAuthStore } from '@/src/store/authStore';
import { ActivityItem, ProjectSummary } from '@/src/types';

const ACTIVITY: ActivityItem[] = [
  { id: '1', type: 'inspection_started', description: 'Inspection started — 12 Oak St', timestamp: '2 min ago', color: 'green' },
  { id: '2', type: 'defect_added', description: 'Critical defect added — 8 Pine Ave', timestamp: '1 hr ago', color: 'red' },
  { id: '3', type: 'report_generated', description: 'Report generated — 45 Elm Rd', timestamp: '3 hr ago', color: 'orange' },
];

const DOT_COLOR: Record<ActivityItem['color'], string> = {
  green: Colors.light.success,
  orange: Colors.light.warning,
  red: Colors.light.error,
};

const QUICK_ACTIONS = [
  { label: 'New\nInspection', icon: 'camera.fill' as const, route: '/(tabs)/inspect', primary: true },
  { label: 'View\nReports', icon: 'doc.text.fill' as const, route: '/(tabs)/reports', primary: false },
  { label: 'Projects', icon: 'folder.fill' as const, route: '/(tabs)/projects', primary: false },
  { label: 'Profile', icon: 'person.fill' as const, route: '/(tabs)/profile', primary: false },
];

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function StatusTag({ status }: { status: ProjectSummary['status'] }) {
  const map = {
    active: { bg: '#DCFCE7', text: '#15803D', label: 'Active' },
    pending: { bg: '#FEF9C3', text: '#A16207', label: 'Pending' },
    completed: { bg: '#F3F4F6', text: '#6B7280', label: 'Done' },
  };
  const s = map[status];
  return (
    <View style={[styles.tag, { backgroundColor: s.bg }]}>
      <Text style={[styles.tagText, { color: s.text }]}>{s.label}</Text>
    </View>
  );
}

function ProjectCard({ project, onPress }: { project: ProjectSummary; onPress: () => void }) {
  return (
    <Pressable style={styles.projectCard} onPress={onPress}>
      <View style={styles.projectCardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.projectName} numberOfLines={1}>{project.name}</Text>
          <Text style={styles.projectAddress} numberOfLines={1}>{project.address}</Text>
        </View>
        <StatusTag status={project.status} />
      </View>
      <View style={styles.projectMeta}>
        <Text style={styles.projectMetaText}>
          {project.trade.charAt(0).toUpperCase() + project.trade.slice(1)} · {project.build_stage.replace('-', ' ')}
        </Text>
        <Text style={styles.projectMetaText}>
          {project.inspection_count} inspection{project.inspection_count !== 1 ? 's' : ''}
        </Text>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { projects, stats, isLoading } = useProjects();

  const firstName = user?.full_name?.split(' ')[0] ?? 'Inspector';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Hero header */}
        <View style={styles.hero}>
          <View>
            <Text style={styles.heroGreeting}>{greeting},</Text>
            <Text style={styles.heroName}>{firstName} 👋</Text>
          </View>
          <Pressable style={styles.avatar} onPress={() => router.push('/(tabs)/profile')}>
            <Text style={styles.avatarText}>
              {(user?.full_name ?? 'U').charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* Stats bar */}
        <View style={styles.statsRow}>
          <StatCard label="Active" value={stats.active} />
          <View style={styles.statDivider} />
          <StatCard label="Pending" value={stats.pending} />
          <View style={styles.statDivider} />
          <StatCard label="Total" value={stats.total} />
        </View>

        {/* Quick actions */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map((a) => (
            <Pressable
              key={a.label}
              style={[styles.quickCard, a.primary && styles.quickCardPrimary]}
              onPress={() => router.push(a.route as `/${string}`)}>
              <IconSymbol name={a.icon} size={24} color={a.primary ? '#FFFFFF' : Colors.light.primary} />
              <Text style={[styles.quickLabel, a.primary && styles.quickLabelPrimary]}>{a.label}</Text>
            </Pressable>
          ))}
        </View>

        {/* Active projects */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Projects</Text>
          <Pressable onPress={() => router.push('/(tabs)/projects')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>Loading projects…</Text>
          </View>
        ) : projects.filter((p) => p.status === 'active').length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No active projects. Tap + to start an inspection.</Text>
          </View>
        ) : (
          projects
            .filter((p) => p.status === 'active')
            .slice(0, 4)
            .map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                onPress={() => router.push(`/inspection/project?id=${p.id}` as `/${string}`)}
              />
            ))
        )}

        {/* Recent activity */}
        <Text style={[styles.sectionTitle, { marginTop: Spacing.lg }]}>Recent Activity</Text>
        {ACTIVITY.map((item) => (
          <View key={item.id} style={styles.activityRow}>
            <View style={[styles.activityDot, { backgroundColor: DOT_COLOR[item.color] }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.activityDesc}>{item.description}</Text>
              <Text style={styles.activityTime}>{item.timestamp}</Text>
            </View>
          </View>
        ))}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.hero },
  scroll: { flex: 1, backgroundColor: Colors.light.background },
  hero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.light.hero,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  heroGreeting: { fontFamily: Fonts.sans, fontSize: 14, color: '#9CA3AF' },
  heroName: { fontFamily: Fonts.sansBold, fontSize: 26, color: '#FFFFFF', marginTop: 2 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: Fonts.sansBold, fontSize: 18, color: '#FFFFFF' },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: Spacing.lg,
    marginTop: -Spacing.md,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    ...Shadow.md,
  },
  statCard: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: Fonts.sansBold, fontSize: 28, color: Colors.light.hero },
  statLabel: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: Colors.light.border },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 17,
    color: Colors.light.hero,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
    marginBottom: Spacing.sm,
  },
  seeAll: { fontFamily: Fonts.sansMedium, fontSize: 13, color: Colors.light.primary },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  quickCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    ...Shadow.sm,
  },
  quickCardPrimary: { backgroundColor: Colors.light.primary },
  quickLabel: { fontFamily: Fonts.sansSemiBold, fontSize: 13, color: Colors.light.hero, lineHeight: 18 },
  quickLabelPrimary: { color: '#FFFFFF' },
  projectCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },
  projectCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  projectName: { fontFamily: Fonts.sansSemiBold, fontSize: 14, color: Colors.light.hero },
  projectAddress: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted, marginTop: 2 },
  tag: { borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontFamily: Fonts.sansMedium, fontSize: 11 },
  projectMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  projectMetaText: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted },
  emptyCard: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    marginHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  emptyText: { fontFamily: Fonts.sans, fontSize: 14, color: Colors.light.muted, textAlign: 'center' },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  activityDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  activityDesc: { fontFamily: Fonts.sans, fontSize: 13, color: Colors.light.text, lineHeight: 18 },
  activityTime: { fontFamily: Fonts.sans, fontSize: 11, color: Colors.light.muted, marginTop: 2 },
});
