import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import { GOALS, ACTIVITY_LEVELS } from '../../utils/planGenerator';

export default function StepBiometrics({
  selectedGoal,
  setSelectedGoal,
  targetChange,
  setTargetChange,
  gender,
  setGender,
  age,
  setAge,
  height,
  setHeight,
  weight,
  setWeight,
  activityLevel,
  setActivityLevel,
  activeGoalConfig,
  computedBMI,
  computedTargets,
}) {
  function triggerHaptic() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  return (
    <View>
      {/* Goal Selector */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Primary Fitness Objective</Text>
        <Text style={styles.cardSub}>
          Calibrates daily caloric expenditure, macronutrient targets, and recovery volume.
        </Text>

        <View style={styles.goalsContainer}>
          {GOALS.map(g => {
            const isSelected = selectedGoal === g.id;
            return (
              <TouchableOpacity
                key={g.id}
                activeOpacity={0.8}
                style={[
                  styles.goalCard,
                  isSelected && { borderColor: g.color, backgroundColor: g.color + '18' },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setSelectedGoal(g.id);
                  setTargetChange(String(g.defaultTargetKg));
                }}
              >
                <View style={[styles.goalIconWrap, { backgroundColor: g.color + '22' }]}>
                  <Ionicons name={g.icon} size={24} color={g.color} />
                </View>
                <View style={styles.goalInfo}>
                  <Text style={[styles.goalTitle, isSelected && { color: g.color }]}>{g.title}</Text>
                  <Text style={styles.goalSub}>{g.subtitle}</Text>
                </View>
                {isSelected && (
                  <View style={[styles.goalCheckmark, { backgroundColor: g.color }]}>
                    <Ionicons name="checkmark" size={14} color={THEME.background} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Target Delta Input */}
        <View style={styles.targetSection}>
          <Text style={styles.label}>{activeGoalConfig.targetLabel} (kg)</Text>
          <View style={styles.targetInputRow}>
            <TextInput
              style={[styles.input, styles.targetInput]}
              value={targetChange}
              onChangeText={setTargetChange}
              keyboardType="numeric"
              placeholder={String(activeGoalConfig.defaultTargetKg)}
              placeholderTextColor={THEME.textMuted}
              maxLength={4}
            />
            <Text style={styles.targetUnit}>kg</Text>
            <View style={styles.quickPillsRow}>
              {(selectedGoal === 'loss'
                ? [3, 5, 8, 10, 15]
                : selectedGoal === 'gain'
                ? [3, 5, 8, 10, 12]
                : [2, 3, 5, 7]
              ).map(kg => (
                <TouchableOpacity
                  key={kg}
                  style={[
                    styles.quickPill,
                    targetChange === String(kg) && { backgroundColor: activeGoalConfig.color, borderColor: activeGoalConfig.color },
                  ]}
                  onPress={() => {
                    triggerHaptic();
                    setTargetChange(String(kg));
                  }}
                >
                  <Text style={[
                    styles.quickPillText,
                    targetChange === String(kg) && { color: THEME.background, fontWeight: 'bold' },
                  ]}>
                    {kg} kg
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* Biometrics Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Physical Biometrics</Text>
        <Text style={styles.cardSub}>
          Used for the Mifflin-St Jeor equation to compute Basal Metabolic Rate (BMR) & TDEE.
        </Text>

        <Text style={styles.label}>Biological Sex</Text>
        <View style={styles.genderRow}>
          {[
            { id: 'male', label: 'Male ♂' },
            { id: 'female', label: 'Female ♀' },
          ].map(g => (
            <TouchableOpacity
              key={g.id}
              style={[
                styles.genderBtn,
                gender === g.id && { backgroundColor: activeGoalConfig.color, borderColor: activeGoalConfig.color },
              ]}
              onPress={() => {
                triggerHaptic();
                setGender(g.id);
              }}
            >
              <Text style={[
                styles.genderBtnText,
                gender === g.id && { color: THEME.background, fontWeight: 'bold' },
              ]}>
                {g.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.bioGrid}>
          <View style={styles.bioCol}>
            <Text style={styles.label}>Age (yrs)</Text>
            <TextInput
              style={styles.input}
              value={age}
              onChangeText={setAge}
              keyboardType="numeric"
              placeholder="25"
              placeholderTextColor={THEME.textMuted}
              maxLength={3}
            />
          </View>
          <View style={styles.bioCol}>
            <Text style={styles.label}>Height (cm)</Text>
            <TextInput
              style={styles.input}
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
              placeholder="175"
              placeholderTextColor={THEME.textMuted}
              maxLength={3}
            />
          </View>
          <View style={styles.bioCol}>
            <Text style={styles.label}>Weight (kg)</Text>
            <TextInput
              style={styles.input}
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
              placeholder="72"
              placeholderTextColor={THEME.textMuted}
              maxLength={4}
            />
          </View>
        </View>

        <Text style={[styles.label, { marginTop: SPACING.md }]}>Activity Level</Text>
        <View style={styles.activityList}>
          {ACTIVITY_LEVELS.map(lvl => {
            const isSelected = activityLevel === lvl.id;
            return (
              <TouchableOpacity
                key={lvl.id}
                style={[
                  styles.activityItem,
                  isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '18' },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setActivityLevel(lvl.id);
                }}
              >
                <View style={styles.activityTextWrap}>
                  <Text style={[styles.activityLabel, isSelected && { color: activeGoalConfig.color }]}>
                    {lvl.label}
                  </Text>
                  <Text style={styles.activityDesc}>{lvl.desc}</Text>
                </View>
                {isSelected && (
                  <Ionicons name="radio-button-on" size={18} color={activeGoalConfig.color} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Real-time BMR/BMI preview */}
      <View style={[styles.previewCard, { borderColor: activeGoalConfig.color + '66' }]}>
        <View style={styles.previewHeader}>
          <Ionicons name="analytics-outline" size={18} color={activeGoalConfig.color} />
          <Text style={[styles.previewTitle, { color: activeGoalConfig.color }]}>
            Metabolic Baseline
          </Text>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>
              BMI: <Text style={{ color: computedBMI.color, fontWeight: 'bold' }}>{computedBMI.bmi} ({computedBMI.label})</Text>
            </Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>
              BMR: <Text style={{ color: THEME.text, fontWeight: 'bold' }}>{computedTargets.bmr} kcal</Text>
            </Text>
          </View>
          <View style={styles.metaChip}>
            <Text style={styles.metaChipText}>
              TDEE: <Text style={{ color: THEME.text, fontWeight: 'bold' }}>{computedTargets.tdee} kcal</Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
    ...SHADOWS.sm,
  },
  cardTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  goalsContainer: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  goalIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  goalSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
  goalCheckmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  targetSection: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  label: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
    marginBottom: 6,
  },
  targetInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  targetInput: {
    width: 70,
    textAlign: 'center',
  },
  targetUnit: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  quickPillsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
    justifyContent: 'flex-end',
  },
  quickPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  quickPillText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  genderRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  genderBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.panel,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  genderBtnText: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  bioGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  bioCol: {
    flex: 1,
  },
  input: {
    backgroundColor: THEME.panel,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: RADII.md,
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '600',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
  },
  activityList: {
    gap: 8,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
    justifyContent: 'space-between',
  },
  activityTextWrap: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  activityLabel: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  activityDesc: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
  previewCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    ...SHADOWS.sm,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  previewTitle: {
    fontSize: FONTS.sm,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  metaChip: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  metaChipText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
});
