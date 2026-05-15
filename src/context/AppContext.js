import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  getSetting, setSetting, getAllSettings,
  getWorkoutCompletions, toggleExercise, updateSets, updateLogNote,
  getMealCompletions, toggleMealItem,
  getWaterGlasses, setWaterGlasses,
  getDailyNote, saveDailyNote,
  getWeeklyReview, saveWeeklyReview,
  getStreakData,
  getCustomPlan, saveCustomPlan, clearCustomPlan,
} from '../database/db';
import {
  getPhase, isRestDay, getDayType, getWorkoutForDay, getDietForDay,
  WORKOUT_PLANS, DIET_PLANS, PHASES as DEFAULT_PHASES,
} from '../data/workoutData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [currentWeek, setCurrentWeek] = useState(1);
  const [currentDay, setCurrentDay] = useState(0);
  const [waterTarget, setWaterTarget] = useState(12);
  const [totalWeeks, setTotalWeeks] = useState(16);
  const [goal, setGoal] = useState('');

  const [customPlan, setCustomPlan] = useState(null);

  // Per-day state (loaded on demand)
  const [workoutCompletions, setWorkoutCompletions] = useState({});
  const [mealCompletions, setMealCompletions] = useState({});
  const [waterGlasses, setWaterGlassesState] = useState(0);
  const [dailyNote, setDailyNoteState] = useState(null);
  const [weeklyReview, setWeeklyReviewState] = useState(null);
  const [streak, setStreak] = useState(0);

  // Calculate today's week/day from start date
  function calcCurrentWeekDay(start) {
    const now = new Date();
    // Parse as local midnight to avoid UTC offset issues (e.g. IST +5:30)
    const [y, mo, d] = start.split('-').map(Number);
    const startLocal = new Date(y, mo - 1, d);
    const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((todayLocal - startLocal) / (1000 * 60 * 60 * 24));
    const week = Math.min(Math.max(Math.floor(diff / 7) + 1, 1), 16);
    // Use actual day of week: JS getDay() 0=Sun,1=Mon,...,6=Sat → convert to Mon=0,...,Sun=6
    const day = (now.getDay() + 6) % 7;
    return { week, day };
  }

  // Load initial settings
  useEffect(() => {
    async function init() {
      try {
        const settings = await getAllSettings();
        const complete = settings.onboarding_complete === '1';
        setOnboardingComplete(complete);

        if (complete) {
          const start = settings.start_date;
          const wt = parseInt(settings.water_target || '12');
          const tw = parseInt(settings.total_weeks || '16');
          const g = settings.goal || '';
          setStartDate(start);
          setWaterTarget(wt);
          setTotalWeeks(tw);
          setGoal(g);

          const cp = await getCustomPlan();
          setCustomPlan(cp);

          const { week, day } = calcCurrentWeekDay(start);
          setCurrentWeek(week);
          setCurrentDay(day);
          await loadDayData(week, day);
          await calcStreak();
        }
      } catch (e) {
        console.error('Init error:', e);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  async function loadDayData(week, day) {
    const [wc, mc, wg, dn, wr] = await Promise.all([
      getWorkoutCompletions(week, day),
      getMealCompletions(week, day),
      getWaterGlasses(week, day),
      getDailyNote(week, day),
      getWeeklyReview(week),
    ]);
    setWorkoutCompletions(wc);
    setMealCompletions(mc);
    setWaterGlassesState(wg);
    setDailyNoteState(dn);
    setWeeklyReviewState(wr);
  }

  async function calcStreak() {
    const data = await getStreakData();
    // Count consecutive training days excluding rest days (day index 6 = Sunday)
    let s = 0;
    const today = new Date();
    for (let i = data.length - 1; i >= 0; i--) {
      const { week, day } = data[i];
      if (isRestDay(day)) continue;
      s++;
    }
    setStreak(s);
  }

  // Navigation
  const navigateToDay = useCallback(async (week, day) => {
    setCurrentWeek(week);
    setCurrentDay(day);
    await loadDayData(week, day);
  }, []);

  const goToToday = useCallback(async (sd) => {
    const date = sd || startDate;
    if (!date) return;
    const { week, day } = calcCurrentWeekDay(date);
    setCurrentWeek(week);
    setCurrentDay(day);
    await loadDayData(week, day);
  }, [startDate]);

  // Workout actions
  const toggleExerciseCompletion = useCallback(async (exerciseIndex) => {
    const current = workoutCompletions[exerciseIndex];
    const isCompleted = current?.completed === 1;
    await toggleExercise(currentWeek, currentDay, exerciseIndex, isCompleted);
    const updated = await getWorkoutCompletions(currentWeek, currentDay);
    setWorkoutCompletions(updated);
    await calcStreak();
  }, [currentWeek, currentDay, workoutCompletions]);

  const updateExerciseSets = useCallback(async (exerciseIndex, sets) => {
    await updateSets(currentWeek, currentDay, exerciseIndex, sets);
    const updated = await getWorkoutCompletions(currentWeek, currentDay);
    setWorkoutCompletions(updated);
  }, [currentWeek, currentDay]);

  const updateExerciseNote = useCallback(async (exerciseIndex, note) => {
    await updateLogNote(currentWeek, currentDay, exerciseIndex, note);
    const updated = await getWorkoutCompletions(currentWeek, currentDay);
    setWorkoutCompletions(updated);
  }, [currentWeek, currentDay]);

  // Meal actions
  const toggleMeal = useCallback(async (mealId, itemIndex) => {
    const key = `${mealId}-${itemIndex}`;
    const current = mealCompletions[key];
    const isCompleted = current?.completed === 1;
    await toggleMealItem(currentWeek, currentDay, mealId, itemIndex, isCompleted);
    const updated = await getMealCompletions(currentWeek, currentDay);
    setMealCompletions(updated);
  }, [currentWeek, currentDay, mealCompletions]);

  // Water actions
  const updateWater = useCallback(async (glasses) => {
    await setWaterGlasses(currentWeek, currentDay, glasses);
    setWaterGlassesState(glasses);
  }, [currentWeek, currentDay]);

  // Notes actions
  const saveNote = useCallback(async (note) => {
    await saveDailyNote(currentWeek, currentDay, note);
    const updated = await getDailyNote(currentWeek, currentDay);
    setDailyNoteState(updated);
  }, [currentWeek, currentDay]);

  // Weekly review
  const saveReview = useCallback(async (rating, reflection) => {
    await saveWeeklyReview(currentWeek, rating, reflection);
    const updated = await getWeeklyReview(currentWeek);
    setWeeklyReviewState(updated);
  }, [currentWeek]);

  // Onboarding completion
  const completeOnboarding = useCallback(async (data) => {
    await setSetting('onboarding_complete', '1');
    await setSetting('start_date', data.startDate);
    await setSetting('water_target', String(data.waterTarget || 12));
    await setSetting('total_weeks', String(data.totalWeeks || 16));
    await setSetting('goal', data.goal || '');

    setStartDate(data.startDate);
    setWaterTarget(data.waterTarget || 12);
    setTotalWeeks(data.totalWeeks || 16);
    setGoal(data.goal || '');

    const { week, day } = calcCurrentWeekDay(data.startDate);
    setCurrentWeek(week);
    setCurrentDay(day);
    await loadDayData(week, day);
    setOnboardingComplete(true);
  }, []);

  const updateWaterTarget = useCallback(async (target) => {
    await setSetting('water_target', String(target));
    setWaterTarget(target);
  }, []);

  const updateGoal = useCallback(async (newGoal) => {
    await setSetting('goal', newGoal);
    setGoal(newGoal);
  }, []);

  const updateCustomPlan = useCallback(async (plan) => {
    await saveCustomPlan(plan);
    setCustomPlan(plan);
  }, []);

  const resetCustomPlan = useCallback(async () => {
    await clearCustomPlan();
    setCustomPlan(null);
  }, []);

  const getEffectiveWorkout = useCallback((week, day) => {
    if (!customPlan?.workoutPlans) return getWorkoutForDay(week, day);
    const phase = getPhase(week);
    const dayType = getDayType(day);
    const plans = customPlan.workoutPlans;
    const phasePlan = plans[phase] || WORKOUT_PLANS[phase];
    if (!phasePlan) return { title: 'Rest', exercises: [] };
    const template = phasePlan[dayType] || WORKOUT_PLANS[phase]?.[dayType];
    if (!template) return { title: 'Rest', exercises: [] };
    return { title: template.title, exercises: template.exercises };
  }, [customPlan]);

  const getEffectiveDiet = useCallback((dayIndex) => {
    if (!customPlan?.dietPlans) return getDietForDay(dayIndex);
    const planKey = isRestDay(dayIndex) ? 'rest' : 'training';
    return customPlan.dietPlans[planKey] || getDietForDay(dayIndex);
  }, [customPlan]);

  const getEffectivePhases = useCallback(() => {
    return customPlan?.phases || DEFAULT_PHASES;
  }, [customPlan]);

  const value = {
    loading,
    onboardingComplete,
    startDate,
    currentWeek,
    currentDay,
    waterTarget,
    totalWeeks,
    goal,
    streak,
    customPlan,
    workoutCompletions,
    mealCompletions,
    waterGlasses,
    dailyNote,
    weeklyReview,
    navigateToDay,
    goToToday,
    toggleExerciseCompletion,
    updateExerciseSets,
    updateExerciseNote,
    toggleMeal,
    updateWater,
    saveNote,
    saveReview,
    completeOnboarding,
    updateWaterTarget,
    updateGoal,
    updateCustomPlan,
    resetCustomPlan,
    getEffectiveWorkout,
    getEffectiveDiet,
    getEffectivePhases,
    reloadDayData: () => loadDayData(currentWeek, currentDay),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
