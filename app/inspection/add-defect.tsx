import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Fonts, Radius, Shadow, Spacing } from '@/constants/theme';
import { useDefects } from '@/src/hooks/useInspections';
import { DefectSeverity } from '@/src/types';

const SEVERITIES: { value: DefectSeverity; label: string; desc: string; color: string; bg: string }[] = [
  {
    value: 'critical',
    label: 'Critical',
    desc: 'Immediate safety risk or NCC non-compliance',
    color: Colors.light.error,
    bg: '#FEE2E2',
  },
  {
    value: 'medium',
    label: 'Medium',
    desc: 'Defect that must be rectified before stage sign-off',
    color: Colors.light.warning,
    bg: '#FEF9C3',
  },
  {
    value: 'low',
    label: 'Low',
    desc: 'Minor issue, can be addressed at next scheduled visit',
    color: '#6B7280',
    bg: '#F3F4F6',
  },
];

export default function AddDefectScreen() {
  const router = useRouter();
  const { inspectionId } = useLocalSearchParams<{ inspectionId: string }>();
  const { createDefect } = useDefects(inspectionId ?? '');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState<DefectSeverity>('medium');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Missing field', 'Please enter a defect title.');
      return;
    }
    if (!location.trim()) {
      Alert.alert('Missing field', 'Please enter the defect location.');
      return;
    }

    setSaving(true);
    const result = await createDefect({
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      severity,
    });
    setSaving(false);

    if (result) {
      router.back();
    } else {
      Alert.alert('Error', 'Could not save defect. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <IconSymbol name="xmark" size={18} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Add Defect</Text>
          <Pressable
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}>
            <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save'}</Text>
          </Pressable>
        </View>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          {/* Severity selector */}
          <Text style={styles.sectionLabel}>Severity *</Text>
          {SEVERITIES.map((s) => (
            <Pressable
              key={s.value}
              style={[styles.severityCard, severity === s.value && styles.severityCardSelected]}
              onPress={() => setSeverity(s.value)}>
              <View style={[styles.severityDot, { backgroundColor: s.color }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.severityLabel}>{s.label}</Text>
                <Text style={styles.severityDesc}>{s.desc}</Text>
              </View>
              {severity === s.value && (
                <IconSymbol name="checkmark.circle.fill" size={20} color={s.color} />
              )}
            </Pressable>
          ))}

          {/* Title */}
          <Text style={styles.sectionLabel}>Defect Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Inadequate bracing at top plate"
            placeholderTextColor={Colors.light.muted}
            value={title}
            onChangeText={setTitle}
            maxLength={120}
          />

          {/* Location */}
          <Text style={styles.sectionLabel}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. North wall, Grid 3-4, Level 1"
            placeholderTextColor={Colors.light.muted}
            value={location}
            onChangeText={setLocation}
            maxLength={120}
          />

          {/* Description */}
          <Text style={styles.sectionLabel}>Description</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Describe the defect in detail — dimensions, materials involved, NCC clause reference if known…"
            placeholderTextColor={Colors.light.muted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          {/* AI hint */}
          <View style={styles.aiHint}>
            <IconSymbol name="sparkles" size={14} color={Colors.light.primary} />
            <Text style={styles.aiHintText}>
              NCC clause matching runs automatically when this defect syncs online.
            </Text>
          </View>

          {/* Photo placeholder */}
          <Text style={styles.sectionLabel}>Photos</Text>
          <Pressable
            style={styles.photoPlaceholder}
            onPress={() => Alert.alert('Coming soon', 'Camera capture will be available in the next update.')}>
            <IconSymbol name="camera.fill" size={28} color={Colors.light.muted} />
            <Text style={styles.photoPlaceholderText}>Tap to add photos</Text>
            <Text style={styles.photoPlaceholderSub}>Camera coming in next update</Text>
          </Pressable>

          <View style={{ height: Spacing.xxl }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.light.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  headerTitle: { fontFamily: Fonts.sansBold, fontSize: 18, color: '#FFFFFF' },
  saveBtn: {
    backgroundColor: Colors.light.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  saveBtnText: { fontFamily: Fonts.sansBold, fontSize: 14, color: '#FFFFFF' },
  scroll: { flex: 1, paddingHorizontal: Spacing.lg },
  sectionLabel: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.light.hero,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  severityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 2,
    borderColor: Colors.light.border,
    ...Shadow.sm,
  },
  severityCardSelected: { borderColor: Colors.light.primary },
  severityDot: { width: 12, height: 12, borderRadius: 6 },
  severityLabel: { fontFamily: Fonts.sansSemiBold, fontSize: 14, color: Colors.light.hero },
  severityDesc: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.muted, marginTop: 2 },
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
  textarea: {
    minHeight: 100,
    paddingTop: 12,
  },
  aiHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    backgroundColor: '#FFF7ED',
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  aiHintText: { fontFamily: Fonts.sans, fontSize: 12, color: '#92400E', flex: 1 },
  photoPlaceholder: {
    backgroundColor: Colors.light.surface,
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: Colors.light.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  photoPlaceholderText: { fontFamily: Fonts.sansMedium, fontSize: 14, color: Colors.light.muted },
  photoPlaceholderSub: { fontFamily: Fonts.sans, fontSize: 12, color: Colors.light.border },
});
