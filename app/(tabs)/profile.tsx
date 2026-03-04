import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';
import { useAuthStore } from '@/src/store/authStore';

const ROLE_LABEL: Record<string, string> = {
  admin: 'Admin',
  inspector: 'Inspector',
  tradie: 'Tradie',
};

const ROLE_COLOR: Record<string, { bg: string; text: string }> = {
  admin: { bg: '#EDE9FE', text: '#6D28D9' },
  inspector: { bg: '#DBEAFE', text: '#1D4ED8' },
  tradie: { bg: '#FEF9C3', text: '#A16207' },
};

type MenuRow = {
  icon: Parameters<typeof IconSymbol>[0]['name'];
  label: string;
  onPress: () => void;
  destructive?: boolean;
};

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  if (!user) return null;

  const initials = user.full_name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const role = ROLE_LABEL[user.role] ?? user.role;
  const roleStyle = ROLE_COLOR[user.role] ?? ROLE_COLOR.inspector;

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  const menuSections: { title: string; rows: MenuRow[] }[] = [
    {
      title: 'Account',
      rows: [
        {
          icon: 'person.fill',
          label: 'Edit Profile',
          onPress: () => Alert.alert('Coming soon', 'Profile editing coming in a future update.'),
        },
        {
          icon: 'bell.fill',
          label: 'Notifications',
          onPress: () => Alert.alert('Coming soon', 'Notification settings coming soon.'),
        },
      ],
    },
    {
      title: 'Organisation',
      rows: [
        {
          icon: 'building.2.fill',
          label: 'Manage Team',
          onPress: () => Alert.alert('Coming soon', 'Team management coming in a future update.'),
        },
        {
          icon: 'doc.text.fill',
          label: 'Subscription & Billing',
          onPress: () => Alert.alert('Coming soon', 'Billing portal coming soon.'),
        },
      ],
    },
    {
      title: 'Support',
      rows: [
        {
          icon: 'questionmark.circle.fill',
          label: 'Help & Support',
          onPress: () => Alert.alert('Support', 'Email us at support@buildcheck.com.au'),
        },
        {
          icon: 'info.circle.fill',
          label: 'About BuildCheck',
          onPress: () => Alert.alert('BuildCheck', 'Version 1.0.0 — NCC/QBCC compliance for Australian builders.'),
        },
      ],
    },
    {
      title: '',
      rows: [
        {
          icon: 'arrow.right.square.fill',
          label: 'Sign Out',
          onPress: handleLogout,
          destructive: true,
        },
      ],
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar card */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.name}>{user.full_name}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={[styles.roleBadge, { backgroundColor: roleStyle.bg }]}>
            <Text style={[styles.roleText, { color: roleStyle.text }]}>{role}</Text>
          </View>
        </View>

        {/* Menu sections */}
        {menuSections.map((section, si) => (
          <View key={si} style={styles.section}>
            {section.title ? (
              <Text style={styles.sectionTitle}>{section.title}</Text>
            ) : null}
            <View style={styles.sectionCard}>
              {section.rows.map((row, ri) => (
                <View key={ri}>
                  <Pressable
                    style={({ pressed }) => [styles.menuRow, pressed && styles.menuRowPressed]}
                    onPress={row.onPress}>
                    <View
                      style={[
                        styles.menuIcon,
                        row.destructive && { backgroundColor: '#FEE2E2' },
                      ]}>
                      <IconSymbol
                        name={row.icon}
                        size={18}
                        color={row.destructive ? Colors.light.error : Colors.light.primary}
                      />
                    </View>
                    <Text
                      style={[
                        styles.menuLabel,
                        row.destructive && { color: Colors.light.error },
                      ]}>
                      {row.label}
                    </Text>
                    {!row.destructive && (
                      <IconSymbol name="chevron.right" size={14} color={Colors.light.muted} />
                    )}
                  </Pressable>
                  {ri < section.rows.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        <Text style={styles.version}>BuildCheck v1.0.0 · com.buildcheck.app</Text>
        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  scroll: { flex: 1 },
  avatarCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    backgroundColor: Colors.light.hero,
    paddingBottom: Spacing.xxl,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadow.primary,
  },
  avatarText: { fontFamily: Fonts.sansBold, fontSize: 32, color: '#FFFFFF' },
  name: { fontFamily: Fonts.sansBold, fontSize: 20, color: '#FFFFFF' },
  email: { fontFamily: Fonts.sans, fontSize: 13, color: '#9CA3AF', marginTop: 4 },
  roleBadge: {
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  roleText: { fontFamily: Fonts.sansSemiBold, fontSize: 12 },
  section: { marginTop: Spacing.lg, paddingHorizontal: Spacing.lg },
  sectionTitle: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.light.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadow.sm,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  menuRowPressed: { backgroundColor: Colors.light.surface },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontFamily: Fonts.sansMedium, fontSize: 15, color: Colors.light.hero },
  divider: { height: 1, backgroundColor: Colors.light.border, marginLeft: 66 },
  version: {
    fontFamily: Fonts.mono,
    fontSize: 11,
    color: Colors.light.muted,
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});
