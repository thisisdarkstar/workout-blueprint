import React, { useState, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Animated, Platform, KeyboardAvoidingView,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { PHASES } from '../data/workoutData';
import {
  GOALS,
  ACTIVITY_LEVELS,
  EXPERIENCE_LEVELS,
  EQUIPMENT_OPTIONS,
  DAYS_PER_WEEK_OPTIONS,
  SPLIT_OPTIONS,
  DIET_PREFERENCES,
  calculateTargets,
  calculateBMI,
  generateFullPlan,
} from '../utils/planGenerator';

const TOTAL_STEPS = 5;

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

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

  // Step 2: Training Profile
  const [equipment, setEquipment] = useState('full_gym');
  const [daysPerWeek, setDaysPerWeek] = useState(4);
  const [split, setSplit] = useState('upper_lower');
  const [experience, setExperience] = useState('intermediate');

  // Step 3: Nutrition Lifestyle
  const [dietPreference, setDietPreference] = useState('high_protein');

  // Animation for step transitions
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scrollRef = useRef(null);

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
    age: parseInt(age, 10) || 25,
    height: parseFloat(height) || 175,
    weight: parseFloat(weight) || 70,
    activityLevel,
    equipment,
    daysPerWeek,
    split,
    experience,
    dietPreference,
  }), [
    selectedGoal,
    activeGoalConfig,
    targetChange,
    gender,
    age,
    height,
    weight,
    activityLevel,
    equipment,
    daysPerWeek,
    split,
    experience,
    dietPreference,
  ]);

  const computedTargets = useMemo(() => {
    return calculateTargets(currentProfile);
  }, [currentProfile]);

  const computedBMI = useMemo(() => {
    return calculateBMI(currentProfile.weight, currentProfile.height);
  }, [currentProfile.weight, currentProfile.height]);

  const generatedPlan = useMemo(() => {
    return generateFullPlan(currentProfile);
  }, [currentProfile]);

  function switchStep(nextStep) {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0.2, duration: 100, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 150, useNativeDriver: true }),
    ]).start();
    setStep(nextStep);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }

  function handleNext() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    if (step === 0) {
      const err = validateDate(startDate);
      if (err) { setDateError(err); return; }
      setDateError('');
      switchStep(1);
    } else if (step < TOTAL_STEPS - 1) {
      switchStep(step + 1);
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[styles.scroll, isTablet && styles.scrollTablet]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Brand Header */}
          <View style={styles.header}>
            <View style={styles.logoWrap}>
              <Text style={styles.logo}>⚡</Text>
            </View>
            <Text style={styles.title}>Workout Tracker</Text>
            <Text style={styles.subtitle}>Precision Intelligent Training & Nutrition System</Text>
          </View>

          {/* Stepper Progress */}
          <View style={styles.stepperContainer}>
            <View style={styles.stepperTrack}>
              {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.stepSegment,
                    i <= step && { backgroundColor: activeGoalConfig.color },
                    i === step && styles.stepSegmentActive,
                  ]}
                />
              ))}
            </View>
            <View style={styles.stepLabelsRow}>
              <Text style={styles.stepCounterText}>Step {step + 1} of {TOTAL_STEPS}</Text>
              <Text style={[styles.stepTitleText, { color: activeGoalConfig.color }]}>
                {step === 0 && 'Program Start Date'}
                {step === 1 && 'Goal & Biometrics'}
                {step === 2 && 'Training Setup'}
                {step === 3 && 'Nutrition Lifestyle'}
                {step === 4 && 'Your Generated Program'}
              </Text>
            </View>
          </View>

          <Animated.View style={{ opacity: fadeAnim }}>
            {/* ── STEP 0: START DATE ────────────────────────────────────── */}
            {step === 0 && (
              <View style={styles.card}>
                <View style={styles.stepBadge}>
                  <Ionicons name="calendar" size={16} color={THEME.neon} />
                  <Text style={styles.stepBadgeText}>Timeline Setup</Text>
                </View>
                <Text style={styles.cardTitle}>When are you starting?</Text>
                <Text style={styles.cardSub}>
                  We align your 16-week progression, weekly cycles, and streaks from this day forward.
                </Text>

                <Text style={styles.label}>Start Date (YYYY-MM-DD)</Text>
                <View style={styles.dateInputRow}>
                  <TextInput
                    style={[styles.input, { flex: 1 }, dateError ? styles.inputError : null]}
                    value={startDate}
                    onChangeText={v => { setStartDate(v); setDateError(''); }}
                    placeholder="YYYY-MM-DD"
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
                    <Ionicons name="flash-outline" size={16} color={THEME.neon} />
                    <Text style={styles.todayBtnText}>Today</Text>
                  </TouchableOpacity>
                </View>
                {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}

                <View style={styles.infoBanner}>
                  <Ionicons name="information-circle-outline" size={18} color={THEME.cyan} />
                  <Text style={styles.infoBannerText}>
                    Selecting today sets you at Week 1, Day 1 right now. You can adjust this anytime in Settings.
                  </Text>
                </View>
              </View>
            )}

            {/* ── STEP 1: GOAL & BIOMETRICS ─────────────────────────────── */}
            {step === 1 && (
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
            )}

            {/* ── STEP 2: TRAINING SETUP ────────────────────────────────── */}
            {step === 2 && (
              <View>
                {/* Equipment Picker */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Available Equipment</Text>
                  <Text style={styles.cardSub}>Exercises will be strictly matched to what you have access to.</Text>

                  <View style={styles.optionGrid}>
                    {EQUIPMENT_OPTIONS.map(eq => {
                      const isSelected = equipment === eq.id;
                      return (
                        <TouchableOpacity
                          key={eq.id}
                          style={[
                            styles.optionCard,
                            isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '15' },
                          ]}
                          onPress={() => {
                            triggerHaptic();
                            setEquipment(eq.id);
                          }}
                        >
                          <Ionicons
                            name={eq.icon}
                            size={24}
                            color={isSelected ? activeGoalConfig.color : THEME.textSecondary}
                          />
                          <Text style={[styles.optionTitle, isSelected && { color: activeGoalConfig.color }]}>
                            {eq.label}
                          </Text>
                          <Text style={styles.optionDesc}>{eq.desc}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Training Frequency */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Weekly Frequency</Text>
                  <Text style={styles.cardSub}>How many days per week can you consistently commit to training?</Text>

                  <View style={styles.daysGrid}>
                    {DAYS_PER_WEEK_OPTIONS.map(item => {
                      const isSelected = daysPerWeek === item.days;
                      return (
                        <TouchableOpacity
                          key={item.days}
                          style={[
                            styles.dayOptionBtn,
                            isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '18' },
                          ]}
                          onPress={() => {
                            triggerHaptic();
                            setDaysPerWeek(item.days);
                          }}
                        >
                          <View style={styles.dayOptionHeader}>
                            <Text style={[styles.dayOptionDays, isSelected && { color: activeGoalConfig.color }]}>
                              {item.days} Days
                            </Text>
                            {isSelected && (
                              <Ionicons name="checkmark-circle" size={18} color={activeGoalConfig.color} />
                            )}
                          </View>
                          <Text style={styles.dayOptionDesc}>{item.desc}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Training Split */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Workout Split Structure</Text>
                  <Text style={styles.cardSub}>Select your preferred muscle group division.</Text>

                  <View style={styles.splitList}>
                    {SPLIT_OPTIONS.map(sp => {
                      const isSelected = split === sp.id;
                      return (
                        <TouchableOpacity
                          key={sp.id}
                          style={[
                            styles.splitItem,
                            isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '15' },
                          ]}
                          onPress={() => {
                            triggerHaptic();
                            setSplit(sp.id);
                          }}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.splitTitle, isSelected && { color: activeGoalConfig.color }]}>
                              {sp.label}
                            </Text>
                            <Text style={styles.splitDesc}>{sp.desc}</Text>
                          </View>
                          {isSelected && (
                            <Ionicons name="radio-button-on" size={20} color={activeGoalConfig.color} />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Experience Level */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Experience Level</Text>
                  <Text style={styles.cardSub}>Determines baseline training volume and set progression.</Text>

                  <View style={styles.expRow}>
                    {EXPERIENCE_LEVELS.map(exp => {
                      const isSelected = experience === exp.id;
                      return (
                        <TouchableOpacity
                          key={exp.id}
                          style={[
                            styles.expBtn,
                            isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '18' },
                          ]}
                          onPress={() => {
                            triggerHaptic();
                            setExperience(exp.id);
                          }}
                        >
                          <Ionicons
                            name={exp.icon}
                            size={20}
                            color={isSelected ? activeGoalConfig.color : THEME.textMuted}
                          />
                          <Text style={[styles.expTitle, isSelected && { color: activeGoalConfig.color }]}>
                            {exp.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}

            {/* ── STEP 3: NUTRITION LIFESTYLE ───────────────────────────── */}
            {step === 3 && (
              <View>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Dietary Style & Macros</Text>
                  <Text style={styles.cardSub}>
                    Meal suggestions and protein targets adapt to your nutritional choices.
                  </Text>

                  <View style={styles.dietList}>
                    {DIET_PREFERENCES.map(dp => {
                      const isSelected = dietPreference === dp.id;
                      return (
                        <TouchableOpacity
                          key={dp.id}
                          style={[
                            styles.dietItem,
                            isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '15' },
                          ]}
                          onPress={() => {
                            triggerHaptic();
                            setDietPreference(dp.id);
                          }}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.dietTitle, isSelected && { color: activeGoalConfig.color }]}>
                              {dp.label}
                            </Text>
                            <Text style={styles.dietDesc}>{dp.desc}</Text>
                          </View>
                          {isSelected && (
                            <Ionicons name="checkmark-circle" size={20} color={activeGoalConfig.color} />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Daily Caloric & Macro Breakdown Card */}
                <View style={[styles.card, { borderColor: activeGoalConfig.color + '66' }]}>
                  <Text style={styles.cardTitle}>Target Macro Distribution</Text>
                  <Text style={styles.cardSub}>Calibrated for your {activeGoalConfig.title.toLowerCase()} plan:</Text>

                  <View style={styles.macroCardGrid}>
                    <View style={[styles.macroBox, { borderColor: THEME.orange + '44' }]}>
                      <Text style={[styles.macroVal, { color: THEME.orange }]}>
                        {computedTargets.proteinGrams}g
                      </Text>
                      <Text style={styles.macroLabel}>Protein</Text>
                      <Text style={styles.macroSub}>
                        {Math.round((computedTargets.proteinGrams * 4 / computedTargets.trainingCalories) * 100)}% kcal
                      </Text>
                    </View>

                    <View style={[styles.macroBox, { borderColor: THEME.cyan + '44' }]}>
                      <Text style={[styles.macroVal, { color: THEME.cyan }]}>
                        {computedTargets.carbGrams}g
                      </Text>
                      <Text style={styles.macroLabel}>Carbs</Text>
                      <Text style={styles.macroSub}>
                        {Math.round((computedTargets.carbGrams * 4 / computedTargets.trainingCalories) * 100)}% kcal
                      </Text>
                    </View>

                    <View style={[styles.macroBox, { borderColor: THEME.neon + '44' }]}>
                      <Text style={[styles.macroVal, { color: THEME.neon }]}>
                        {computedTargets.fatGrams}g
                      </Text>
                      <Text style={styles.macroLabel}>Fats</Text>
                      <Text style={styles.macroSub}>
                        {Math.round((computedTargets.fatGrams * 9 / computedTargets.trainingCalories) * 100)}% kcal
                      </Text>
                    </View>
                  </View>

                  <View style={styles.caloriesBanner}>
                    <View>
                      <Text style={styles.calBannerLabel}>Training Day Intake</Text>
                      <Text style={[styles.calBannerVal, { color: activeGoalConfig.color }]}>
                        {computedTargets.trainingCalories} kcal
                      </Text>
                    </View>
                    <View style={styles.calDivider} />
                    <View>
                      <Text style={styles.calBannerLabel}>Rest Day Intake</Text>
                      <Text style={[styles.calBannerVal, { color: THEME.textSecondary }]}>
                        {computedTargets.restCalories} kcal
                      </Text>
                    </View>
                    <View style={styles.calDivider} />
                    <View>
                      <Text style={styles.calBannerLabel}>Hydration</Text>
                      <Text style={[styles.calBannerVal, { color: THEME.cyan }]}>
                        {computedTargets.waterLiters} L / day
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* ── STEP 4: LIVE PROGRAM PREVIEW ─────────────────────────── */}
            {step === 4 && (
              <View>
                {/* Program Summary Hero */}
                <View style={[styles.card, { borderColor: activeGoalConfig.color, borderWidth: 1.5 }]}>
                  <View style={styles.planBanner}>
                    <View style={[styles.planBadge, { backgroundColor: activeGoalConfig.color }]}>
                      <Ionicons name={activeGoalConfig.icon} size={16} color={THEME.background} />
                      <Text style={styles.planBadgeText}>{activeGoalConfig.title}</Text>
                    </View>
                    <Text style={styles.planChangeText}>
                      {daysPerWeek} Days/Wk · {experience.toUpperCase()}
                    </Text>
                  </View>

                  <Text style={styles.cardTitle}>Weekly Training Blueprint</Text>
                  <Text style={styles.cardSub}>
                    Your customized 7-day schedule with built-in muscular recovery days:
                  </Text>

                  {/* 7-Day Schedule Tiles */}
                  <View style={styles.scheduleGrid}>
                    {(generatedPlan.schedule || []).map((dayItem, idx) => (
                      <View
                        key={idx}
                        style={[
                          styles.scheduleTile,
                          dayItem.isRest && styles.scheduleTileRest,
                          !dayItem.isRest && { borderColor: dayItem.color + '55' },
                        ]}
                      >
                        <View style={styles.tileHeader}>
                          <Text style={[styles.tileDay, !dayItem.isRest && { color: dayItem.color }]}>
                            {dayItem.dayName}
                          </Text>
                          <Ionicons
                            name={dayItem.icon || (dayItem.isRest ? 'bed-outline' : 'barbell-outline')}
                            size={16}
                            color={dayItem.isRest ? THEME.textMuted : dayItem.color}
                          />
                        </View>
                        <Text style={[styles.tileTitle, dayItem.isRest && styles.tileTitleRest]} numberOfLines={1}>
                          {dayItem.title}
                        </Text>
                        <Text style={styles.tileFocus} numberOfLines={1}>{dayItem.focus}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {/* Sample Day Routine Details */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Sample Day 1 Routine</Text>
                  <Text style={styles.cardSub}>
                    {generatedPlan.workoutRoutine[0]?.title} · {generatedPlan.workoutRoutine[0]?.focus}
                  </Text>

                  <View style={styles.sampleExList}>
                    {(generatedPlan.workoutRoutine[0]?.exercises || []).slice(0, 5).map((ex, i) => (
                      <View key={i} style={styles.sampleExRow}>
                        <View style={styles.sampleExNumWrap}>
                          <Text style={styles.sampleExNum}>{i + 1}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.sampleExName}>{ex.name}</Text>
                          <Text style={styles.sampleExTarget}>{ex.target}</Text>
                        </View>
                        <View style={styles.sampleExBadge}>
                          <Text style={styles.sampleExBadgeText}>
                            {ex.duration || `${ex.suggestedSets || 3} sets`}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>

                {/* 16-Week Periodization Roadmap */}
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>16-Week Periodization Roadmap</Text>
                  <Text style={styles.cardSub}>Progressive overload cycles adapt to your performance data.</Text>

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

          {/* Navigation Controls */}
          <View style={styles.buttons}>
            {step > 0 && (
              <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
                <Ionicons name="arrow-back" size={18} color={THEME.textSecondary} />
                <Text style={styles.backBtnText}>Back</Text>
              </TouchableOpacity>
            )}
            {step < TOTAL_STEPS - 1 ? (
              <TouchableOpacity
                style={[styles.nextBtn, { backgroundColor: activeGoalConfig.color }]}
                onPress={handleNext}
              >
                <Text style={styles.nextBtnText}>Continue</Text>
                <Ionicons name="arrow-forward" size={18} color={THEME.background} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.nextBtn, styles.startBtn, { backgroundColor: activeGoalConfig.color }]}
                onPress={handleStart}
              >
                <Ionicons name="rocket" size={20} color={THEME.background} />
                <Text style={styles.nextBtnText}>Launch My Program</Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  scroll: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  scrollTablet: {
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  logoWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: THEME.neon + '22',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
    borderWidth: 1,
    borderColor: THEME.neon + '66',
  },
  logo: {
    fontSize: 26,
  },
  title: {
    fontSize: FONTS.xxl,
    fontWeight: 'bold',
    color: THEME.text,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: FONTS.sm,
    color: THEME.textSecondary,
    marginTop: 4,
    textAlign: 'center',
  },

  // Stepper
  stepperContainer: {
    marginBottom: SPACING.md,
  },
  stepperTrack: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  stepSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: THEME.border,
  },
  stepSegmentActive: {
    height: 4,
  },
  stepLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepCounterText: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  stepTitleText: {
    fontSize: FONTS.sm,
    fontWeight: 'bold',
  },

  // Cards
  card: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
    ...SHADOWS.md,
  },
  cardTitle: {
    fontSize: FONTS.lg,
    fontWeight: 'bold',
    color: THEME.text,
    marginBottom: 4,
  },
  cardSub: {
    fontSize: FONTS.sm,
    color: THEME.textSecondary,
    marginBottom: SPACING.md,
    lineHeight: 18,
  },
  stepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: THEME.neon + '18',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.neon + '44',
    marginBottom: 8,
  },
  stepBadgeText: {
    color: THEME.neon,
    fontSize: FONTS.xs,
    fontWeight: 'bold',
  },

  // Date input
  label: {
    fontSize: FONTS.sm,
    fontWeight: '600',
    color: THEME.textSecondary,
    marginBottom: 6,
  },
  dateInputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  input: {
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: SPACING.md,
    color: THEME.text,
    fontSize: FONTS.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  inputError: {
    borderColor: THEME.accent,
  },
  todayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.neon + '66',
  },
  todayBtnText: {
    color: THEME.neon,
    fontWeight: 'bold',
    fontSize: FONTS.sm,
  },
  errorText: {
    color: THEME.accent,
    fontSize: FONTS.xs,
    marginTop: 4,
  },
  infoBanner: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: THEME.card,
    padding: SPACING.md,
    borderRadius: RADII.md,
    marginTop: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  infoBannerText: {
    flex: 1,
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    lineHeight: 16,
  },

  // Goals
  goalsContainer: {
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
    gap: SPACING.sm,
  },
  goalIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    fontSize: FONTS.md,
    fontWeight: 'bold',
    color: THEME.text,
  },
  goalSub: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
    marginTop: 2,
  },
  goalCheckmark: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Target Delta
  targetSection: {
    marginTop: SPACING.xs,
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
    fontWeight: 'bold',
  },
  quickPillsRow: {
    flexDirection: 'row',
    gap: 6,
    flex: 1,
    flexWrap: 'wrap',
  },
  quickPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: THEME.card,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  quickPillText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },

  // Biometrics
  genderRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  genderBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
  },
  genderBtnText: {
    color: THEME.textSecondary,
    fontWeight: '600',
  },
  bioGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  bioCol: {
    flex: 1,
  },
  activityList: {
    gap: 6,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.sm,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  activityTextWrap: {
    flex: 1,
    marginRight: 8,
  },
  activityLabel: {
    fontSize: FONTS.sm,
    fontWeight: 'bold',
    color: THEME.text,
  },
  activityDesc: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
    marginTop: 2,
  },

  // Preview Cards
  previewCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
  },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  previewTitle: {
    fontSize: FONTS.sm,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaChip: {
    backgroundColor: THEME.panel,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  metaChipText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },

  // Equipment & Options Grids
  optionGrid: {
    gap: SPACING.sm,
  },
  optionCard: {
    padding: SPACING.md,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
    gap: 4,
  },
  optionTitle: {
    fontSize: FONTS.md,
    fontWeight: 'bold',
    color: THEME.text,
    marginTop: 4,
  },
  optionDesc: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
    lineHeight: 16,
  },

  // Days Grid
  daysGrid: {
    gap: SPACING.sm,
  },
  dayOptionBtn: {
    padding: SPACING.md,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  dayOptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  dayOptionDays: {
    fontSize: FONTS.md,
    fontWeight: 'bold',
    color: THEME.text,
  },
  dayOptionDesc: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
  },

  // Splits
  splitList: {
    gap: SPACING.sm,
  },
  splitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
    gap: 8,
  },
  splitTitle: {
    fontSize: FONTS.md,
    fontWeight: 'bold',
    color: THEME.text,
  },
  splitDesc: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
    marginTop: 2,
  },

  // Experience
  expRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  expBtn: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
    alignItems: 'center',
    gap: 6,
  },
  expTitle: {
    fontSize: FONTS.xs,
    fontWeight: 'bold',
    color: THEME.text,
    textAlign: 'center',
  },

  // Diet
  dietList: {
    gap: SPACING.sm,
  },
  dietItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
    gap: 8,
  },
  dietTitle: {
    fontSize: FONTS.md,
    fontWeight: 'bold',
    color: THEME.text,
  },
  dietDesc: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
    marginTop: 2,
  },

  // Macro Card Grid
  macroCardGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  macroBox: {
    flex: 1,
    backgroundColor: THEME.card,
    padding: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  macroVal: {
    fontSize: FONTS.lg,
    fontWeight: 'bold',
  },
  macroLabel: {
    fontSize: FONTS.xs,
    fontWeight: 'bold',
    color: THEME.text,
    marginTop: 2,
  },
  macroSub: {
    fontSize: 10,
    color: THEME.textMuted,
    marginTop: 2,
  },

  caloriesBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: THEME.card,
    padding: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
  },
  calBannerLabel: {
    fontSize: 10,
    color: THEME.textMuted,
    textTransform: 'uppercase',
  },
  calBannerVal: {
    fontSize: FONTS.md,
    fontWeight: 'bold',
    marginTop: 2,
  },
  calDivider: {
    width: 1,
    height: 28,
    backgroundColor: THEME.border,
  },

  // Step 4 Blueprint
  planBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.md,
  },
  planBadgeText: {
    color: THEME.background,
    fontWeight: 'bold',
    fontSize: FONTS.sm,
  },
  planChangeText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },

  scheduleGrid: {
    gap: 6,
  },
  scheduleTile: {
    backgroundColor: THEME.card,
    borderRadius: RADII.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  scheduleTileRest: {
    opacity: 0.55,
    borderStyle: 'dashed',
  },
  tileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tileDay: {
    fontSize: FONTS.xs,
    fontWeight: 'bold',
    color: THEME.textSecondary,
  },
  tileTitle: {
    fontSize: FONTS.sm,
    fontWeight: 'bold',
    color: THEME.text,
    marginTop: 2,
  },
  tileTitleRest: {
    color: THEME.textMuted,
  },
  tileFocus: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
  },

  // Sample Exercise List
  sampleExList: {
    gap: 8,
  },
  sampleExRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.sm,
    backgroundColor: THEME.card,
    borderRadius: RADII.sm,
    gap: SPACING.sm,
  },
  sampleExNumWrap: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sampleExNum: {
    fontSize: FONTS.xs,
    color: THEME.textSecondary,
    fontWeight: 'bold',
  },
  sampleExName: {
    fontSize: FONTS.sm,
    fontWeight: '600',
    color: THEME.text,
  },
  sampleExTarget: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
  },
  sampleExBadge: {
    backgroundColor: THEME.panel,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.sm,
  },
  sampleExBadgeText: {
    fontSize: FONTS.xs,
    color: THEME.neon,
    fontWeight: '600',
  },

  // Phases
  phaseCard: {
    borderLeftWidth: 3,
    backgroundColor: THEME.card,
    borderRadius: RADII.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  phaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  phaseName: {
    fontWeight: 'bold',
    fontSize: FONTS.sm,
  },
  phaseWeeks: {
    fontSize: FONTS.xs,
    color: THEME.textMuted,
  },
  phaseFocus: {
    fontSize: FONTS.xs,
    color: THEME.textSecondary,
    marginTop: 2,
  },

  // Bottom Buttons
  buttons: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  backBtnText: {
    color: THEME.textSecondary,
    fontSize: FONTS.md,
    fontWeight: '600',
  },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: RADII.md,
    ...SHADOWS.md,
  },
  startBtn: {
    gap: 8,
  },
  nextBtnText: {
    color: THEME.background,
    fontSize: FONTS.md,
    fontWeight: 'bold',
  },
});
