import React, { useState, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Animated, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { PHASES } from '../data/workoutData';
import {
  GOALS,
  ACTIVITY_LEVELS,
  calculateTargets,
  calculateBMI,
  generateDietPlan,
} from '../utils/planGenerator';

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);

  // Step 0: Start Date
  const [startDate, setStartDate] = useState(getTodayString());
  const [dateError, setDateError] = useState('');

  // Step 1: Goal & Biometrics
  const [selectedGoal, setSelectedGoal] = useState('muscle');
  const [targetChange, setTargetChange] = useState('3');
  const [gender, setGender] = useState('male');
  const [age, setAge] = useState('25');
  const [height, setHeight] = useState('175');
  const [weight, setWeight] = useState('72');
  const [activityLevel, setActivityLevel] = useState('moderate');

  // Animation for step transitions
  const fadeAnim = useRef(new Animated.Value(1)).current;

  function triggerHaptic(style = Haptics.ImpactFeedbackStyle.Light) {
    Haptics.impactAsync(style);
  }

  function getTodayString() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  }

  function validateDate(val) {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(val)) return 'Use format YYYY-MM-DD';
    const d = new Date(val);
    if (isNaN(d.getTime())) return 'Invalid date';
    return '';
  }

  const activeGoalConfig = useMemo(() => {
    return GOALS.find(g => g.id === selectedGoal) || GOALS[1];
  }, [selectedGoal]);

  const currentProfile = useMemo(() => ({
    goal: selectedGoal,
    goalTitle: activeGoalConfig.title,
    targetChangeKg: parseFloat(targetChange) || activeGoalConfig.defaultTargetKg,
    gender,
    age: parseInt(age) || 25,
    height: parseFloat(height) || 175,
    weight: parseFloat(weight) || 70,
    activityLevel,
  }), [selectedGoal, activeGoalConfig, targetChange, gender, age, height, weight, activityLevel]);

  const computedTargets = useMemo(() => {
    return calculateTargets(currentProfile);
  }, [currentProfile]);

  const computedBMI = useMemo(() => {
    return calculateBMI(currentProfile.weight, currentProfile.height);
  }, [currentProfile.weight, currentProfile.height]);

  const sampleDiet = useMemo(() => {
    return generateDietPlan(currentProfile);
  }, [currentProfile]);

  function switchStep(nextStep) {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0.3, duration: 100, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
    setStep(nextStep);
  }

  function handleNext() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    if (step === 0) {
      const err = validateDate(startDate);
      if (err) { setDateError(err); return; }
      setDateError('');
      switchStep(1);
    } else if (step === 1) {
      switchStep(2);
    }
  }

  function handleBack() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    if (step > 0) switchStep(step - 1);
  }

  async function handleStart() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
    await completeOnboarding({
      startDate,
      goal: activeGoalConfig.title,
      profile: currentProfile,
    });
  }

  const phases = Object.entries(PHASES);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🥊</Text>
          <Text style={styles.title}>Workout Tracker</Text>
          <Text style={styles.subtitle}>Personalized Boxing & Nutrition Program</Text>
        </View>

        {/* Step Indicators */}
        <View style={styles.steps}>
          {[0, 1, 2].map(i => (
            <View
              key={i}
              style={[
                styles.stepDot,
                step === i && styles.stepDotActive,
                step > i && styles.stepDotDone,
              ]}
            />
          ))}
        </View>

        <Animated.View style={{ opacity: fadeAnim }}>
          {/* Step 0: Start Date */}
          {step === 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>When did you start?</Text>
              <Text style={styles.cardSub}>Set your program start date to accurately track your weeks, days, and streaks.</Text>
              <Text style={styles.label}>Start Date (YYYY-MM-DD)</Text>
              <View style={styles.dateInputRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }, dateError ? styles.inputError : null]}
                  value={startDate}
                  onChangeText={v => { setStartDate(v); setDateError(''); }}
                  placeholder="2025-01-01"
                  placeholderTextColor={THEME.textMuted}
                  keyboardType="numeric"
                  maxLength={10}
                />
                <TouchableOpacity
                  style={styles.todayBtn}
                  onPress={() => {
                    triggerHaptic();
                    setStartDate(getTodayString());
                    setDateError('');
                  }}
                >
                  <Ionicons name="calendar-outline" size={16} color={THEME.neon} />
                  <Text style={styles.todayBtnText}>Today</Text>
                </TouchableOpacity>
              </View>
              {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}
              <Text style={styles.hint}>Entering today's date means you are starting at Week 1, Day 1.</Text>
            </View>
          )}

          {/* Step 1: Interactive Goal & Biometrics */}
          {step === 1 && (
            <View>
              {/* Primary Goal Selector */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Select Your Primary Goal</Text>
                <Text style={styles.cardSub}>We calibrate your calorie targets, protein ratios, and workout pacing based on this choice.</Text>

                <View style={styles.goalsContainer}>
                  {GOALS.map(g => {
                    const isSelected = selectedGoal === g.id;
                    return (
                      <TouchableOpacity
                        key={g.id}
                        activeOpacity={0.8}
                        style={[
                          styles.goalCard,
                          isSelected && { borderColor: g.color, backgroundColor: g.color + '15' },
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

                {/* Conditional Target Delta (kg to lose/gain) */}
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
                <Text style={styles.cardTitle}>Your Biometrics</Text>
                <Text style={styles.cardSub}>Used to calculate accurate Mifflin-St Jeor Basal Metabolic Rate and TDEE.</Text>

                {/* Gender Toggle */}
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

                {/* Age, Height, Weight Grid */}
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

                {/* Activity Level Selector */}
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

              {/* Real-time Computed Targets Preview */}
              <View style={[styles.previewCard, { borderColor: activeGoalConfig.color + '66' }]}>
                <View style={styles.previewHeader}>
                  <Ionicons name="calculator-outline" size={18} color={activeGoalConfig.color} />
                  <Text style={[styles.previewTitle, { color: activeGoalConfig.color }]}>
                    Your Personalized Daily Targets
                  </Text>
                </View>

                <View style={styles.previewStatsRow}>
                  <View style={styles.previewStatBox}>
                    <Text style={[styles.previewStatValue, { color: activeGoalConfig.color }]}>
                      {computedTargets.trainingCalories}
                    </Text>
                    <Text style={styles.previewStatLabel}>Calories (Training)</Text>
                    <Text style={styles.previewStatSub}>kcal/day</Text>
                  </View>

                  <View style={styles.previewStatDivider} />

                  <View style={styles.previewStatBox}>
                    <Text style={[styles.previewStatValue, { color: THEME.orange }]}>
                      {computedTargets.proteinGrams}g
                    </Text>
                    <Text style={styles.previewStatLabel}>Protein Target</Text>
                    <Text style={styles.previewStatSub}>~{(computedTargets.proteinGrams / (parseFloat(weight) || 70)).toFixed(1)} g/kg</Text>
                  </View>

                  <View style={styles.previewStatDivider} />

                  <View style={styles.previewStatBox}>
                    <Text style={[styles.previewStatValue, { color: THEME.cyan }]}>
                      {computedTargets.waterLiters}L
                    </Text>
                    <Text style={styles.previewStatLabel}>Hydration</Text>
                    <Text style={styles.previewStatSub}>{computedTargets.waterGlasses} glasses</Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaChip}>
                    <Text style={styles.metaChipText}>
                      BMI: <Text style={{ color: computedBMI.color, fontWeight: 'bold' }}>{computedBMI.bmi} ({computedBMI.label})</Text>
                    </Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Text style={styles.metaChipText}>
                      TDEE: <Text style={{ color: THEME.text, fontWeight: 'bold' }}>{computedTargets.tdee} kcal</Text>
                    </Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Text style={styles.metaChipText}>
                      Rest Days: <Text style={{ color: THEME.text, fontWeight: 'bold' }}>{computedTargets.restCalories} kcal</Text>
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Step 2: Plan Overview & Schedule */}
          {step === 2 && (
            <View>
              <View style={[styles.card, { borderColor: activeGoalConfig.color + '55', borderWidth: 1 }]}>
                <View style={styles.planBanner}>
                  <View style={[styles.planBadge, { backgroundColor: activeGoalConfig.color }]}>
                    <Ionicons name={activeGoalConfig.icon} size={16} color={THEME.background} />
                    <Text style={styles.planBadgeText}>{activeGoalConfig.title}</Text>
                  </View>
                  <Text style={styles.planChangeText}>
                    Target: {targetChange} kg {selectedGoal === 'loss' ? 'loss' : 'gain'}
                  </Text>
                </View>

                <Text style={styles.cardTitle}>Your Personalized Nutrition Schedule</Text>
                <Text style={styles.cardSub}>
                  Meals are divided into balanced portions to hit your {computedTargets.trainingCalories} kcal and {computedTargets.proteinGrams}g protein targets:
                </Text>

                <View style={styles.mealListPreview}>
                  {sampleDiet.trainingDay.meals.slice(0, 4).map((m, i) => (
                    <View key={i} style={styles.mealPreviewItem}>
                      <View style={styles.mealPreviewLeft}>
                        <Text style={styles.mealPreviewIcon}>{m.icon}</Text>
                        <View>
                          <Text style={styles.mealPreviewName}>{m.name}</Text>
                          <Text style={styles.mealPreviewTiming}>{m.timing}</Text>
                        </View>
                      </View>
                      <View style={styles.mealPreviewRight}>
                        <Text style={styles.mealPreviewKcal}>🔥 ~{m.suggestedCalories} kcal</Text>
                        <Text style={styles.mealPreviewProtein}>🥩 ~{m.suggestedProtein}g prot</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              {/* 16-Week Phase Progression */}
              <View style={styles.card}>
                <Text style={styles.cardTitle}>16-Week Boxing Progression</Text>
                <Text style={styles.cardSub}>Adapted specifically for your {activeGoalConfig.title.toLowerCase()} focus.</Text>

                {phases.map(([num, phase]) => (
                  <View key={num} style={[styles.phaseCard, { borderLeftColor: phase.color }]}>
                    <View style={styles.phaseHeader}>
                      <Text style={[styles.phaseName, { color: phase.color }]}>{phase.name}</Text>
                      <Text style={styles.phaseWeeks}>{phase.weeks}</Text>
                    </View>
                    <Text style={styles.phaseFocus}>{phase.focus}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </Animated.View>

        {/* Bottom Buttons */}
        <View style={styles.buttons}>
          {step > 0 && (
            <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          )}
          {step < 2 ? (
            <TouchableOpacity
              style={[styles.nextBtn, { backgroundColor: activeGoalConfig.color }]}
              onPress={handleNext}
            >
              <Text style={styles.nextBtnText}>Next</Text>
              <Ionicons name="arrow-forward" size={16} color={THEME.background} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.startBtn, { backgroundColor: activeGoalConfig.color }]}
              onPress={handleStart}
            >
              <Text style={styles.startBtnText}>Start My Program 🚀</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  scroll: { padding: SPACING.md, paddingBottom: SPACING.xl },
  header: { alignItems: 'center', marginBottom: SPACING.lg, marginTop: SPACING.md },
  logo: { fontSize: 52 },
  title: { color: THEME.neon, fontSize: FONTS.xxl, fontWeight: 'bold', marginTop: 6 },
  subtitle: { color: THEME.textSecondary, fontSize: FONTS.sm, marginTop: 4, textAlign: 'center' },
  steps: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: SPACING.lg },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: THEME.border },
  stepDotActive: { backgroundColor: THEME.neon, width: 28 },
  stepDotDone: { backgroundColor: THEME.neon + '88' },
  card: {
    backgroundColor: THEME.card,
    borderRadius: 14,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  cardTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold', marginBottom: 4 },
  cardSub: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: SPACING.md, lineHeight: 19 },
  label: { color: THEME.text, fontSize: FONTS.sm, marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: THEME.panel,
    color: THEME.text,
    borderRadius: 10,
    padding: 12,
    fontSize: FONTS.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  inputError: { borderColor: THEME.accent },
  dateInputRow: { flexDirection: 'row', gap: SPACING.sm },
  todayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    backgroundColor: THEME.neon + '20',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.neon + '44',
  },
  todayBtnText: { color: THEME.neon, fontWeight: '600', fontSize: FONTS.sm },
  errorText: { color: THEME.accent, fontSize: FONTS.xs, marginTop: 4 },
  hint: { color: THEME.textMuted, fontSize: FONTS.xs, marginTop: 8, lineHeight: 18 },

  // Goals
  goalsContainer: { gap: SPACING.sm, marginBottom: SPACING.md },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  goalIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  goalInfo: { flex: 1 },
  goalTitle: { color: THEME.text, fontSize: FONTS.md, fontWeight: 'bold' },
  goalSub: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  goalCheckmark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Target Change
  targetSection: {
    marginTop: SPACING.xs,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  targetInputRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, flexWrap: 'wrap' },
  targetInput: { width: 70, textAlign: 'center', fontSize: FONTS.lg, fontWeight: 'bold' },
  targetUnit: { color: THEME.textSecondary, fontSize: FONTS.md, fontWeight: '600' },
  quickPillsRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' },
  quickPill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.border,
    backgroundColor: THEME.panel,
  },
  quickPillText: { color: THEME.textSecondary, fontSize: FONTS.xs },

  // Biometrics
  genderRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  genderBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: THEME.panel,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  genderBtnText: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600' },
  bioGrid: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.xs },
  bioCol: { flex: 1 },

  // Activity
  activityList: { gap: 6 },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.panel,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  activityTextWrap: { flex: 1, paddingRight: 8 },
  activityLabel: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600' },
  activityDesc: { color: THEME.textMuted, fontSize: FONTS.xs, marginTop: 2 },

  // Live preview card
  previewCard: {
    backgroundColor: THEME.panel,
    borderRadius: 14,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
  },
  previewHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: SPACING.sm },
  previewTitle: { fontSize: FONTS.sm, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 0.5 },
  previewStatsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: SPACING.xs },
  previewStatBox: { alignItems: 'center', flex: 1 },
  previewStatValue: { fontSize: FONTS.xxl, fontWeight: 'bold' },
  previewStatLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2, textAlign: 'center' },
  previewStatSub: { color: THEME.textMuted, fontSize: 10, marginTop: 1 },
  previewStatDivider: { width: 1, height: 36, backgroundColor: THEME.border },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: SPACING.md, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: THEME.border },
  metaChip: { backgroundColor: THEME.card, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  metaChipText: { color: THEME.textSecondary, fontSize: FONTS.xs },

  // Step 2 Plan Summary
  planBanner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  planBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  planBadgeText: { color: THEME.background, fontSize: FONTS.xs, fontWeight: 'bold' },
  planChangeText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  mealListPreview: { gap: 8, marginTop: 4 },
  mealPreviewItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  mealPreviewLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mealPreviewIcon: { fontSize: 22 },
  mealPreviewName: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600' },
  mealPreviewTiming: { color: THEME.textMuted, fontSize: FONTS.xs },
  mealPreviewRight: { alignItems: 'flex-end' },
  mealPreviewKcal: { color: THEME.orange, fontSize: FONTS.xs, fontWeight: '600' },
  mealPreviewProtein: { color: THEME.neon, fontSize: FONTS.xs },

  phaseCard: {
    backgroundColor: THEME.panel,
    borderRadius: 10,
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
    borderLeftWidth: 4,
  },
  phaseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  phaseName: { fontSize: FONTS.sm, fontWeight: 'bold' },
  phaseWeeks: { color: THEME.textSecondary, fontSize: FONTS.xs },
  phaseFocus: { color: THEME.text, fontSize: FONTS.xs },

  // Buttons
  buttons: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.sm },
  backBtn: {
    flex: 1, padding: 15, borderRadius: 12, borderWidth: 1,
    borderColor: THEME.border, alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { color: THEME.textSecondary, fontSize: FONTS.md, fontWeight: '600' },
  nextBtn: {
    flex: 2, padding: 15, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  nextBtnText: { color: THEME.background, fontSize: FONTS.md, fontWeight: 'bold' },
  startBtn: {
    flex: 1, padding: 16, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  startBtnText: { color: THEME.background, fontSize: FONTS.md, fontWeight: 'bold' },
});
