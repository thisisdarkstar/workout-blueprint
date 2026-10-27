import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII } from '../../constants/theme';

const STEP_TITLES = [
  'Program Start Date',
  'Goal & Biometrics',
  'Training Setup',
  'Nutrition Lifestyle',
  'Your Generated Program',
];

export default function OnboardingProgressBar({
  step,
  totalSteps = 5,
  accentColor = THEME.neon,
  onBack,
  onOpenRestore,
}) {
  return (
    <View style={styles.container}>
      {/* Brand Header */}
      <View style={styles.brandRow}>
        {step > 0 ? (
          <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color={THEME.text} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
        <View style={styles.headerCenter}>
          <View style={styles.logoWrap}>
            <Text style={styles.logo}>⚡</Text>
          </View>
          <Text style={styles.title}>Workout Blueprint</Text>
        </View>
        {step === 0 && onOpenRestore ? (
          <TouchableOpacity
            onPress={onOpenRestore}
            style={styles.restoreHeaderBtn}
            activeOpacity={0.75}
          >
            <Ionicons name="cloud-download-outline" size={14} color={THEME.cyan} />
            <Text style={styles.restoreHeaderText}>Restore</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
      </View>
      <Text style={styles.subtitle}>Precision Intelligent Training & Nutrition System</Text>

      {/* Stepper Progress Bar */}
      <View style={styles.stepperContainer}>
        <View style={styles.stepperTrack}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.stepSegment,
                i <= step && { backgroundColor: accentColor },
                i === step && styles.stepSegmentActive,
              ]}
            />
          ))}
        </View>
        <View style={styles.stepLabelsRow}>
          <Text style={styles.stepCounterText}>Step {step + 1} of {totalSteps}</Text>
          <Text style={[styles.stepTitleText, { color: accentColor }]}>
            {STEP_TITLES[step] || ''}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xs,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: THEME.panel,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  backPlaceholder: {
    width: 36,
  },
  restoreHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  restoreHeaderText: {
    color: THEME.cyan,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.neon + '44',
  },
  logo: {
    fontSize: 16,
  },
  title: {
    color: THEME.text,
    fontSize: FONTS.xl,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  subtitle: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 4,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  stepperContainer: {
    marginTop: SPACING.xs,
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  stepperTrack: {
    flexDirection: 'row',
    gap: 5,
    height: 5,
  },
  stepSegment: {
    flex: 1,
    backgroundColor: THEME.border,
    borderRadius: 3,
  },
  stepSegmentActive: {
    height: 5,
  },
  stepLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  stepCounterText: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
  stepTitleText: {
    fontSize: FONTS.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
