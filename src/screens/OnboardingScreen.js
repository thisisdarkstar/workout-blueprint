import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Animated, Platform, KeyboardAvoidingView,
  useWindowDimensions, BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { PHASES, DAYS } from '../data/workoutData';
import {
  GOALS,
  calculateTargets,
  calculateBMI,
  generateFullPlan,
} from '../utils/planGenerator';

import OnboardingProgressBar from '../components/onboarding/OnboardingProgressBar';
import StepDate from '../components/onboarding/StepDate';
import StepBiometrics from '../components/onboarding/StepBiometrics';
import StepTraining from '../components/onboarding/StepTraining';
import StepNutrition from '../components/onboarding/StepNutrition';
import StepBlueprint from '../components/onboarding/StepBlueprint';
import { RestoreBackupModal } from '../components/settings/BackupRestoreModal';

const TOTAL_STEPS = 5;

export default function OnboardingScreen() {
  const { completeOnboarding, restoreBackup } = useApp();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [step, setStep] = useState(0);

  // Restore Modal State
  const [restoreModalVisible, setRestoreModalVisible] = useState(false);
  const [restoreError, setRestoreError] = useState('');

  // Step 0: Start Date
  const [startDate, setStartDate] = useState(getTodayString());
  const [dateError, setDateError] = useState('');

  // Step 1: Goal & Biometrics (Defaulted to 62kg & Weight Loss)
  const [selectedGoal, setSelectedGoal] = useState('loss');
  const [targetChange, setTargetChange] = useState('5');
  const [gender, setGender] = useState('male');
  const [age, setAge] = useState('25');
  const [height, setHeight] = useState('175');
  const [weight, setWeight] = useState('62');
  const [activityLevel, setActivityLevel] = useState('moderate');

  // Step 2: Training Profile (Defaulted to 6-Day Push / Pull / Legs + Abs)
  const [equipment, setEquipment] = useState('full_gym');
  const [daysPerWeek, setDaysPerWeek] = useState(6);
  const [split, setSplit] = useState('ppl');
  const [experience, setExperience] = useState('intermediate');

  // Step 3: Nutrition Lifestyle
  const [dietPreference, setDietPreference] = useState('high_protein');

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

  const computedTargets = useMemo(() => {
    return calculateTargets({
      goal: selectedGoal,
      gender,
      age: parseInt(age, 10) || 25,
      height: parseFloat(height) || 175,
      weight: parseFloat(weight) || 62,
      activityLevel,
      targetChangeKg: parseFloat(targetChange) || 5,
      dietPreference,
    });
  }, [selectedGoal, gender, age, height, weight, activityLevel, targetChange, dietPreference]);

  const computedBMI = useMemo(() => {
    return calculateBMI(parseFloat(weight) || 62, parseFloat(height) || 175);
  }, [weight, height]);

  const generatedPlan = useMemo(() => {
    try {
      return generateFullPlan({
        goal: selectedGoal,
        gender,
        age: parseInt(age, 10) || 25,
        height: parseFloat(height) || 175,
        weight: parseFloat(weight) || 62,
        activityLevel,
        targetChangeKg: parseFloat(targetChange) || 5,
        equipment,
        daysPerWeek,
        split,
        splitType: split,
        experience,
        dietPreference,
      });
    } catch (e) {
      console.warn('generateFullPlan preview error:', e);
      return null;
    }
  }, [selectedGoal, gender, age, height, weight, activityLevel, targetChange, equipment, daysPerWeek, split, experience, dietPreference]);

  const sampleTrainingDay = useMemo(() => {
    const schedule = generatedPlan?.weeklySchedule || [];
    const idx = schedule.findIndex(d => !d.isRest);
    const day = (idx >= 0 ? schedule[idx] : schedule[0]) || null;
    if (!day) {
      return {
        dayName: 'Day 1',
        label: 'Full Body Workout',
        focus: 'Primary Strength',
        type: 'fullbody',
      };
    }
    return { ...day, dayName: DAYS[idx >= 0 ? idx : 0] || 'Day 1' };
  }, [generatedPlan]);

  const sampleRoutine = useMemo(() => {
    if (!generatedPlan?.workoutPlans || !sampleTrainingDay) {
      return { title: 'Day 1 Workout', exercises: [] };
    }
    const phase1 = generatedPlan.workoutPlans[1] || {};
    return phase1[sampleTrainingDay.type] || { title: sampleTrainingDay.label || 'Day 1 Workout', exercises: [] };
  }, [generatedPlan, sampleTrainingDay]);

  const phases = useMemo(() => {
    return Object.entries(generatedPlan?.phases || PHASES || {});
  }, [generatedPlan]);

  function transitionStep(nextStep) {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
    setStep(nextStep);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }

  function handleNext() {
    if (step === 0) {
      const err = validateDate(startDate);
      if (err) {
        setDateError(err);
        triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
        return;
      }
      setDateError('');
    }
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    transitionStep(step + 1);
  }

  function handleBack() {
    triggerHaptic();
    transitionStep(step - 1);
  }

  useEffect(() => {
    // Onboarding owns only step-back navigation. When we're at step 0 we
    // return false so the global ExitConfirmProvider takes over and shows
    // the exit confirmation modal instead of exiting outright.
    const onBackPress = () => {
      if (step > 0) {
        handleBack();
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [step]);

  async function handleLaunch() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const profile = {
      goal: selectedGoal,
      goalTitle: activeGoalConfig.title,
      targetChangeKg: parseFloat(targetChange) || 5,
      gender,
      age: parseInt(age, 10) || 25,
      height: parseFloat(height) || 175,
      weight: parseFloat(weight) || 62,
      activityLevel,
      equipment,
      daysPerWeek,
      split,
      splitType: split,
      experience,
      dietPreference,
    };

    await completeOnboarding({
      startDate,
      totalWeeks: 16,
      goal: activeGoalConfig.title,
      profile,
    });
  }

  async function handleRestore(data) {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
    setRestoreError('');
    try {
      const ok = await restoreBackup(data);
      if (ok) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setRestoreModalVisible(false);
      } else {
        setRestoreError('Failed to restore backup data.');
      }
    } catch (err) {
      setRestoreError(err?.message || 'Error restoring backup.');
    }
  }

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
          <OnboardingProgressBar
            step={step}
            totalSteps={TOTAL_STEPS}
            accentColor={activeGoalConfig.color}
            onBack={handleBack}
            onOpenRestore={() => setRestoreModalVisible(true)}
          />

          <Animated.View style={{ opacity: fadeAnim }}>
            {step === 0 && (
              <StepDate
                startDate={startDate}
                onChangeStartDate={v => { setStartDate(v); setDateError(''); }}
                dateError={dateError}
                onSetToday={() => {
                  triggerHaptic();
                  setStartDate(getTodayString());
                  setDateError('');
                }}
                onOpenRestore={() => setRestoreModalVisible(true)}
              />
            )}

            {step === 1 && (
              <StepBiometrics
                selectedGoal={selectedGoal}
                setSelectedGoal={setSelectedGoal}
                targetChange={targetChange}
                setTargetChange={setTargetChange}
                gender={gender}
                setGender={setGender}
                age={age}
                setAge={setAge}
                height={height}
                setHeight={setHeight}
                weight={weight}
                setWeight={setWeight}
                activityLevel={activityLevel}
                setActivityLevel={setActivityLevel}
                activeGoalConfig={activeGoalConfig}
                computedBMI={computedBMI}
                computedTargets={computedTargets}
              />
            )}

            {step === 2 && (
              <StepTraining
                equipment={equipment}
                setEquipment={setEquipment}
                daysPerWeek={daysPerWeek}
                setDaysPerWeek={setDaysPerWeek}
                split={split}
                setSplit={setSplit}
                experience={experience}
                setExperience={setExperience}
                activeGoalConfig={activeGoalConfig}
              />
            )}

            {step === 3 && (
              <StepNutrition
                dietPreference={dietPreference}
                setDietPreference={setDietPreference}
                activeGoalConfig={activeGoalConfig}
                computedTargets={computedTargets}
              />
            )}

            {step === 4 && (
              <StepBlueprint
                generatedPlan={generatedPlan}
                activeGoalConfig={activeGoalConfig}
                daysPerWeek={daysPerWeek}
                experience={experience}
                sampleTrainingDay={sampleTrainingDay}
                sampleRoutine={sampleRoutine}
                phases={phases}
              />
            )}
          </Animated.View>

          {/* Action Button */}
          {step < TOTAL_STEPS - 1 ? (
            <TouchableOpacity
              style={[styles.nextBtn, { backgroundColor: activeGoalConfig.color }]}
              onPress={handleNext}
              activeOpacity={0.85}
            >
              <Text style={styles.nextBtnText}>Continue</Text>
              <Ionicons name="arrow-forward" size={18} color={THEME.background} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.launchBtn, { backgroundColor: activeGoalConfig.color }]}
              onPress={handleLaunch}
              activeOpacity={0.85}
            >
              <Ionicons name="rocket-outline" size={20} color={THEME.background} />
              <Text style={styles.launchBtnText}>Launch My Program</Text>
            </TouchableOpacity>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      <RestoreBackupModal
        visible={restoreModalVisible}
        onClose={() => {
          setRestoreModalVisible(false);
          setRestoreError('');
        }}
        onRestore={handleRestore}
        importError={restoreError}
        setImportError={setRestoreError}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  scroll: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xl,
  },
  scrollTablet: {
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADII.md,
    paddingVertical: 16,
    marginTop: SPACING.md,
    ...SHADOWS.md,
  },
  nextBtnText: {
    color: THEME.background,
    fontSize: FONTS.md,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  launchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADII.md,
    paddingVertical: 18,
    marginTop: SPACING.md,
    ...SHADOWS.lg,
  },
  launchBtnText: {
    color: THEME.background,
    fontSize: FONTS.lg,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
