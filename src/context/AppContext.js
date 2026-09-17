import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  getSetting, setSetting, getAllSettings,
  getWorkoutCompletions, toggleExercise, updateSets, updateLogNote,
  getMealCompletions, toggleMealItem,
  getWaterGlasses, setWaterGlasses,
  getDailyNote, saveDailyNote,
  getWeeklyReview, saveWeeklyReview, getAllReviews,
  getStreakData, getWeeklyWorkoutStats,
  getCustomPlan, saveCustomPlan, clearCustomPlan,
  getUserProfile, saveUserProfile,
  logWeight as dbLogWeight, getWeightHistory, deleteWeightLog as dbDeleteWeightLog,
  getWeeklyMealCompletions, getWeeklyWaterStats, resetAllData,
  logExerciseSet, getExerciseSetLogs, getAllDaySetLogs, getPreviousSessionSets,
  deleteExerciseSetLog, exportAllUserData, importUserData,
} from '../database/db';
import {
  getPhase, isRestDay, getDayType, getWorkoutForDay, getDietForDay,
  WORKOUT_PLANS, DIET_PLANS, PHASES as DEFAULT_PHASES,
  DAYS, DAY_TYPES,
} from '../data/workoutData';
import { generateFullPlan } from '../utils/planGenerator';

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
  const [userProfile, setUserProfile] = useState(null);

  const [customPlan, setCustomPlan] = useState(null);

  // Per-day state (loaded on demand)
  const [workoutCompletions, setWorkoutCompletions] = useState({});
  const [mealCompletions, setMealCompletions] = useState({});
  const [waterGlasses, setWaterGlassesState] = useState(0);
  const [dailyNote, setDailyNoteState] = useState(null);
  const [weeklyReview, setWeeklyReviewState] = useState(null);
  const [streak, setStreak] = useState(0);
  const [weekCompletionDays, setWeekCompletionDays] = useState(new Set());
  const [daySetLogs, setDaySetLogs] = useState({});
  const [weightLogs, setWeightLogs] = useState([]);
  const [latestWeight, setLatestWeight] = useState(null);

  // Helper to check if a day is a rest day according to the user's custom schedule
  const isEffectiveRest = useCallback((dayIdx) => {
    if (customPlan?.weeklySchedule && customPlan.weeklySchedule[dayIdx]) {
      return !!customPlan.weeklySchedule[dayIdx].isRest;
    }
    return isRestDay(dayIdx);
  }, [customPlan]);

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

          const prof = await getUserProfile();
          setUserProfile(prof);

          const wHistory = await getWeightHistory();
          setWeightLogs(wHistory);
          setLatestWeight(wHistory.length > 0 ? wHistory[0].weight : (prof?.weight ? parseFloat(prof.weight) : null));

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
    setWorkoutCompletions({});
    setMealCompletions({});
    setWaterGlassesState(0);
    setDailyNoteState(null);
    setWeeklyReviewState(null);
    setWeekCompletionDays(new Set());
    setDaySetLogs({});

    const [wc, mc, wg, dn, wr, weekStats, daySets] = await Promise.all([
      getWorkoutCompletions(week, day),
      getMealCompletions(week, day),
      getWaterGlasses(week, day),
      getDailyNote(week, day),
      getWeeklyReview(week),
      getWeeklyWorkoutStats(week),
      getAllDaySetLogs(week, day),
    ]);
    setWorkoutCompletions(wc);
    setMealCompletions(mc);
    setWaterGlassesState(wg);
    setDailyNoteState(dn);
    setWeeklyReviewState(wr);
    setWeekCompletionDays(new Set(weekStats.filter(r => r.done > 0).map(r => r.day)));

    const setLogsMap = {};
    (daySets || []).forEach(s => {
      if (!setLogsMap[s.exercise_index]) setLogsMap[s.exercise_index] = [];
      setLogsMap[s.exercise_index].push(s);
    });
    setDaySetLogs(setLogsMap);
  }

  async function calcStreak() {
    const data = await getStreakData();
    const completedDates = new Set(data.filter(d => !isEffectiveRest(d.day)).map(d => d.date));

    let s = 0;
    const todayLocal = new Date();
    todayLocal.setHours(0, 0, 0, 0);
    const cursor = new Date(todayLocal);

    for (let safety = 0; safety < 200; safety++) {
      const dow = (cursor.getDay() + 6) % 7; // Mon=0 Sun=6
      const dateStr = cursor.toISOString().split('T')[0];

      if (isEffectiveRest(dow)) {
        cursor.setDate(cursor.getDate() - 1);
        continue;
      }
      if (completedDates.has(dateStr)) {
        s++;
      } else if (cursor.getTime() === todayLocal.getTime()) {
        // today not completed yet — don't break the streak
      } else {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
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
    try {
      const current = workoutCompletions[exerciseIndex];
      const isCompleted = current?.completed === 1;
      await toggleExercise(currentWeek, currentDay, exerciseIndex, isCompleted);
      const [updated, weekStats] = await Promise.all([
        getWorkoutCompletions(currentWeek, currentDay),
        getWeeklyWorkoutStats(currentWeek),
      ]);
      setWorkoutCompletions(updated);
      setWeekCompletionDays(new Set(weekStats.filter(r => r.done > 0).map(r => r.day)));
      await calcStreak();
    } catch (err) {
      console.error('toggleExerciseCompletion error:', err);
    }
  }, [currentWeek, currentDay, workoutCompletions]);

  const updateExerciseSets = useCallback(async (exerciseIndex, sets, autoCompleted = null) => {
    try {
      await updateSets(currentWeek, currentDay, exerciseIndex, sets, autoCompleted);
      const [updated, weekStats] = await Promise.all([
        getWorkoutCompletions(currentWeek, currentDay),
        getWeeklyWorkoutStats(currentWeek),
      ]);
      setWorkoutCompletions(updated);
      setWeekCompletionDays(new Set(weekStats.filter(r => r.done > 0).map(r => r.day)));
      if (autoCompleted !== null) {
        await calcStreak();
      }
    } catch (err) {
      console.error('updateExerciseSets error:', err);
    }
  }, [currentWeek, currentDay]);

  const updateExerciseNote = useCallback(async (exerciseIndex, note) => {
    try {
      await updateLogNote(currentWeek, currentDay, exerciseIndex, note);
      const updated = await getWorkoutCompletions(currentWeek, currentDay);
      setWorkoutCompletions(updated);
    } catch (err) {
      console.error('updateExerciseNote error:', err);
    }
  }, [currentWeek, currentDay]);

  // Meal actions
  const toggleMeal = useCallback(async (mealId, itemIndex) => {
    try {
      const key = `${mealId}-${itemIndex}`;
      const current = mealCompletions[key];
      const isCompleted = current?.completed === 1;
      await toggleMealItem(currentWeek, currentDay, mealId, itemIndex, isCompleted);
      const updated = await getMealCompletions(currentWeek, currentDay);
      setMealCompletions(updated);
    } catch (err) {
      console.error('toggleMeal error:', err);
    }
  }, [currentWeek, currentDay, mealCompletions]);

  // Water actions
  const updateWater = useCallback(async (glasses) => {
    try {
      await setWaterGlasses(currentWeek, currentDay, glasses);
      setWaterGlassesState(glasses);
    } catch (err) {
      console.error('updateWater error:', err);
    }
  }, [currentWeek, currentDay]);

  // Notes actions
  const saveNote = useCallback(async (note) => {
    try {
      await saveDailyNote(currentWeek, currentDay, note);
      const updated = await getDailyNote(currentWeek, currentDay);
      setDailyNoteState(updated);
    } catch (err) {
      console.error('saveNote error:', err);
    }
  }, [currentWeek, currentDay]);

  // Weekly review
  const saveReview = useCallback(async (rating, reflection) => {
    try {
      await saveWeeklyReview(currentWeek, rating, reflection);
      const updated = await getWeeklyReview(currentWeek);
      setWeeklyReviewState(updated);
    } catch (err) {
      console.error('saveReview error:', err);
    }
  }, [currentWeek]);

  // Body Weight Tracking
  const loadWeightData = useCallback(async () => {
    const wHistory = await getWeightHistory();
    setWeightLogs(wHistory);
    setLatestWeight(wHistory.length > 0 ? wHistory[0].weight : null);
  }, []);

  const addWeightLog = useCallback(async (weight, note = '') => {
    const entry = await dbLogWeight(weight, note);
    await loadWeightData();
    return entry;
  }, [loadWeightData]);

  const removeWeightLog = useCallback(async (id) => {
    await dbDeleteWeightLog(id);
    await loadWeightData();
  }, [loadWeightData]);

  // Onboarding completion
  const completeOnboarding = useCallback(async (data) => {
    let fullPlan = null;
    const profile = data.profile || null;
    let waterTargetVal = data.waterTarget || 12;

    if (profile) {
      fullPlan = generateFullPlan(profile);
      waterTargetVal = fullPlan.targets.waterGlasses;
      await saveUserProfile(profile);
      await saveCustomPlan(fullPlan);
      setCustomPlan(fullPlan);
      setUserProfile(profile);

      if (profile.weight) {
        await dbLogWeight(profile.weight, 'Initial Starting Weight');
        await loadWeightData();
      }
    }

    await setSetting('onboarding_complete', '1');
    await setSetting('start_date', data.startDate);
    await setSetting('water_target', String(waterTargetVal));
    await setSetting('total_weeks', String(data.totalWeeks || 16));
    const goalText = data.goal || profile?.goalTitle || profile?.goal || '';
    await setSetting('goal', goalText);

    setStartDate(data.startDate);
    setWaterTarget(waterTargetVal);
    setTotalWeeks(data.totalWeeks || 16);
    setGoal(goalText);

    const { week, day } = calcCurrentWeekDay(data.startDate);
    setCurrentWeek(week);
    setCurrentDay(day);
    await loadDayData(week, day);
    setOnboardingComplete(true);
  }, [loadWeightData]);

  const updateUserProfile = useCallback(async (newProfile) => {
    const fullPlan = generateFullPlan(newProfile);
    await saveUserProfile(newProfile);
    await saveCustomPlan(fullPlan);
    const goalText = newProfile.goalTitle || newProfile.goal || '';
    await setSetting('water_target', String(fullPlan.targets.waterGlasses));
    await setSetting('goal', goalText);

    if (newProfile?.weight) {
      await dbLogWeight(newProfile.weight, 'Profile Updated');
      await loadWeightData();
    }

    setUserProfile(newProfile);
    setCustomPlan(fullPlan);
    setWaterTarget(fullPlan.targets.waterGlasses);
    setGoal(goalText);
    await loadDayData(currentWeek, currentDay);
  }, [currentWeek, currentDay, loadWeightData]);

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

  const resetAllProgress = useCallback(async () => {
    await resetAllData();
    setOnboardingComplete(false);
    setStartDate(null);
    setWaterTarget(12);
    setTotalWeeks(16);
    setGoal('');
    setUserProfile(null);
    setCustomPlan(null);
    setWorkoutCompletions({});
    setMealCompletions({});
    setWaterGlassesState(0);
    setDailyNoteState(null);
    setWeeklyReviewState(null);
    setStreak(0);
    setWeekCompletionDays(new Set());
    setWeightLogs([]);
    setLatestWeight(null);
  }, []);

  const logSet = useCallback(async (exerciseIndex, setIndex, weight, reps, completed = 1) => {
    // Optimistic update
    setDaySetLogs(prev => {
      const next = { ...prev };
      const list = next[exerciseIndex] ? [...next[exerciseIndex]] : [];
      const existingIdx = list.findIndex(s => s.set_index === setIndex);
      const item = { exercise_index: exerciseIndex, set_index: setIndex, weight: parseFloat(weight) || 0, reps: parseInt(reps) || 0, completed: completed ? 1 : 0 };
      if (existingIdx >= 0) {
        list[existingIdx] = item;
      } else {
        list.push(item);
      }
      next[exerciseIndex] = list;
      return next;
    });

    await logExerciseSet(currentWeek, currentDay, exerciseIndex, setIndex, weight, reps, completed);
    const updatedDaySets = await getAllDaySetLogs(currentWeek, currentDay);
    const setLogsMap = {};
    (updatedDaySets || []).forEach(s => {
      if (!setLogsMap[s.exercise_index]) setLogsMap[s.exercise_index] = [];
      setLogsMap[s.exercise_index].push(s);
    });
    setDaySetLogs(setLogsMap);
  }, [currentWeek, currentDay]);

  const fetchPrevSets = useCallback(async (exerciseIndex) => {
    return await getPreviousSessionSets(currentWeek, currentDay, exerciseIndex);
  }, [currentWeek, currentDay]);

  const swapExerciseInPlan = useCallback(async (exerciseIndex, newExercise) => {
    let nextPlan = (customPlan && customPlan.workoutPlans) ? JSON.parse(JSON.stringify(customPlan)) : null;
    if (!nextPlan) {
      nextPlan = {
        phases: JSON.parse(JSON.stringify(DEFAULT_PHASES)),
        workoutPlans: JSON.parse(JSON.stringify(WORKOUT_PLANS)),
        weeklySchedule: DAYS.map((d, i) => {
          const dt = DAY_TYPES[i % DAY_TYPES.length];
          return { day: d, ...dt, isRest: dt.type === 'fullRest' };
        }),
      };
    }
    const phase = getPhase(currentWeek);
    const dayType = nextPlan.weeklySchedule ? nextPlan.weeklySchedule[currentDay]?.type : getDayType(currentDay);
    if (nextPlan.workoutPlans[phase] && nextPlan.workoutPlans[phase][dayType]) {
      const exerciseEntry = {
        name: newExercise.name,
        muscleGroup: newExercise.muscleGroup || null,
      };
      if (newExercise.duration) {
        exerciseEntry.duration = newExercise.duration;
      } else {
        exerciseEntry.sets = parseInt(newExercise.sets || newExercise.defaultSets) || 3;
        exerciseEntry.reps = String(newExercise.reps || newExercise.defaultReps || '10-12');
      }
      nextPlan.workoutPlans[phase][dayType].exercises[exerciseIndex] = exerciseEntry;
      await saveCustomPlan(nextPlan);
      setCustomPlan(nextPlan);
    }
  }, [customPlan, currentWeek, currentDay]);

  const exportBackup = useCallback(async () => {
    return await exportAllUserData();
  }, []);

  const restoreBackup = useCallback(async (backupJson) => {
    try {
      let dataObj = backupJson;
      if (typeof backupJson === 'string') {
        dataObj = JSON.parse(backupJson);
      }
      if (!dataObj || typeof dataObj !== 'object' || !dataObj.data) {
        throw new Error('Invalid backup structure');
      }
      await importUserData(dataObj);
      const settings = await getAllSettings();
      const complete = settings.onboarding_complete === '1';
      setOnboardingComplete(complete);
      if (complete) {
        const start = settings.start_date;
        setStartDate(start);
        setWaterTarget(parseInt(settings.water_target || '12', 10));
        setTotalWeeks(parseInt(settings.total_weeks || '16', 10));
        setGoal(settings.goal || '');
        const cp = await getCustomPlan();
        setCustomPlan(cp);
        const prof = await getUserProfile();
        setUserProfile(prof);
        await loadWeightData();
        const { week, day } = calcCurrentWeekDay(start);
        setCurrentWeek(week);
        setCurrentDay(day);
        await loadDayData(week, day);
        await calcStreak();
      }
      return true;
    } catch (err) {
      console.error('restoreBackup error:', err);
      return false;
    }
  }, [loadWeightData]);

  const getEffectiveWorkout = useCallback((week, day) => {
    const phase = getPhase(week);
    if (customPlan?.weeklySchedule && customPlan?.workoutPlans) {
      const daySlot = customPlan.weeklySchedule[day];
      if (daySlot) {
        const phasePlan = customPlan.workoutPlans[phase];
        const template = phasePlan?.[daySlot.type] || phasePlan?.[getDayType(day)];
        if (template) {
          return {
            title: template.title || daySlot.label,
            exercises: template.exercises || [],
            isRest: !!daySlot.isRest,
            dayType: daySlot.type,
            dayLabel: daySlot.label,
            dayIcon: daySlot.icon,
          };
        }
      }
    }
    if (customPlan?.workoutPlans) {
      const dayType = getDayType(day);
      const phasePlan = customPlan.workoutPlans[phase] || WORKOUT_PLANS[phase];
      const template = phasePlan?.[dayType] || WORKOUT_PLANS[phase]?.[dayType];
      if (template) {
        return {
          title: template.title,
          exercises: template.exercises || [],
          isRest: isRestDay(day),
          dayType,
        };
      }
    }
    const fallback = getWorkoutForDay(week, day);
    return {
      title: fallback.title,
      exercises: fallback.exercises || [],
      isRest: isRestDay(day),
      dayType: getDayType(day),
    };
  }, [customPlan]);

  const getEffectiveDiet = useCallback((dayIndex) => {
    let isRest = isRestDay(dayIndex);
    if (customPlan?.weeklySchedule && customPlan.weeklySchedule[dayIndex]) {
      isRest = !!customPlan.weeklySchedule[dayIndex].isRest;
    }
    if (customPlan?.dietPlans) {
      const planKey = isRest ? 'rest' : 'training';
      return customPlan.dietPlans[planKey] || (isRest ? DIET_PLANS.rest : DIET_PLANS.training);
    }
    return isRest ? DIET_PLANS.rest : DIET_PLANS.training;
  }, [customPlan]);

  const getEffectivePhases = useCallback(() => {
    return customPlan?.phases || DEFAULT_PHASES;
  }, [customPlan]);

  const reloadDayData = useCallback(() => {
    return loadDayData(currentWeek, currentDay);
  }, [currentWeek, currentDay]);

  const value = useMemo(() => ({
    loading,
    onboardingComplete,
    startDate,
    currentWeek,
    currentDay,
    waterTarget,
    totalWeeks,
    goal,
    userProfile,
    streak,
    customPlan,
    workoutCompletions,
    weekCompletionDays,
    mealCompletions,
    waterGlasses,
    dailyNote,
    weeklyReview,
    daySetLogs,
    isEffectiveRest,
    navigateToDay,
    goToToday,
    toggleExerciseCompletion,
    updateExerciseSets,
    updateExerciseNote,
    logSet,
    fetchPrevSets,
    swapExerciseInPlan,
    toggleMeal,
    updateWater,
    saveNote,
    saveReview,
    completeOnboarding,
    updateUserProfile,
    updateWaterTarget,
    updateGoal,
    updateCustomPlan,
    resetCustomPlan,
    resetAllProgress,
    getEffectiveWorkout,
    getEffectiveDiet,
    getEffectivePhases,
    weightLogs,
    latestWeight,
    logWeight: addWeightLog,
    deleteWeightLog: removeWeightLog,
    loadWeightData,
    exportBackup,
    restoreBackup,
    getAllReviews,
    getWeeklyMealCompletions,
    getWeeklyWaterStats,
    reloadDayData,
  }), [
    loading,
    onboardingComplete,
    startDate,
    currentWeek,
    currentDay,
    waterTarget,
    totalWeeks,
    goal,
    userProfile,
    streak,
    customPlan,
    workoutCompletions,
    weekCompletionDays,
    mealCompletions,
    waterGlasses,
    dailyNote,
    weeklyReview,
    daySetLogs,
    isEffectiveRest,
    navigateToDay,
    goToToday,
    toggleExerciseCompletion,
    updateExerciseSets,
    updateExerciseNote,
    logSet,
    fetchPrevSets,
    swapExerciseInPlan,
    toggleMeal,
    updateWater,
    saveNote,
    saveReview,
    completeOnboarding,
    updateUserProfile,
    updateWaterTarget,
    updateGoal,
    updateCustomPlan,
    resetCustomPlan,
    resetAllProgress,
    getEffectiveWorkout,
    getEffectiveDiet,
    getEffectivePhases,
    weightLogs,
    latestWeight,
    addWeightLog,
    removeWeightLog,
    loadWeightData,
    exportBackup,
    restoreBackup,
    reloadDayData,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
