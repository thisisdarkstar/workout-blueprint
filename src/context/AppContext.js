import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { AppState } from 'react-native';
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
import {
  generateFullPlan,
  getDietPeriodization,
  PROGRESSION_WAVES,
  calculateTargets,
  calcCurrentWeekDay,
  getLocalDateString,
} from '../utils/planGenerator';

const AppContext = createContext(null);

// ── Progressive Overload (Intra-Phase 4-Week Waves) ──────────────────────────
// Within each 4-week mesocycle:
// Week 1: Accumulation (Baseline form, RPE 7)
// Week 2: Progression (+1 rep or +2.5kg, RPE 7.5-8)
// Week 3: Peak Overload (+1 set on compounds, high effort RPE 8.5-9) -> Aligns with Maintenance Refeed Week!
// Week 4: Active Deload (-1 set, -30% fatigue dissipation, RPE 6)

export const PROGRESSION_LABELS = {
  1: 'Accumulation',
  2: 'Progression',
  3: 'Peak Overload',
  4: 'Active Deload',
};

/**
 * Return a new exercise object whose sets/reps and guidance tips have been shifted
 * by the per-week progression wave. Duration-only entries pass through.
 */
function applyWeekProgression(exercise, weekInPhase) {
  if (!exercise) return exercise;
  if (exercise.duration && exercise.sets == null && exercise.reps == null) {
    return exercise;
  }

  const wave = PROGRESSION_WAVES[weekInPhase] || PROGRESSION_WAVES[1];
  const next = { ...exercise };

  if (typeof exercise.sets === 'number') {
    const isCompound = exercise.tier === 'compound' || (!exercise.tier && exercise.sets >= 3);
    if (weekInPhase === 3 && isCompound) {
      next.sets = Math.min(5, exercise.sets + 1);
    } else if (weekInPhase === 4) {
      next.sets = Math.max(2, exercise.sets - 1);
    } else {
      next.sets = exercise.sets;
    }
  }

  next.reps = exercise.reps;
  next.rir = exercise.rir || wave.rpe;
  next.overloadTip = wave.overloadTip || exercise.instructions || 'Aim for clean form at target RIR.';

  return next;
}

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

  // Token that identifies the currently-active (week, day) slot. Every
  // `loadDayData` call bumps it. Async DB fetches (from loadDayData or
  // mutations) capture the token at start and refuse to write state back
  // if the user has navigated to a different week/day in the meantime.
  // This prevents previous-week completions from bleeding into a new week.
  const loadTokenRef = useRef(0);
  const lastAutoSyncDateRef = useRef(getLocalDateString());

  // Helper to check if a day is a rest day according to the user's custom schedule
  const isEffectiveRest = useCallback((dayIdx) => {
    if (customPlan?.weeklySchedule && customPlan.weeklySchedule[dayIdx]) {
      return !!customPlan.weeklySchedule[dayIdx].isRest;
    }
    return isRestDay(dayIdx);
  }, [customPlan]);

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

          let cp = await getCustomPlan();
          let prof = await getUserProfile();

          // Auto-migrate to version 5 plan generator (6-Day PPL: pure Back/Bi/Forearms + Chest/Tri/Shldr + Legs/Abs)
          if (cp && prof) {
            if (!cp.weeklySchedule || !cp.weeklySchedule[0]?.day || cp.version !== 5) {
              prof = {
                ...prof,
                daysPerWeek: 6,
                split: 'ppl',
                splitType: 'ppl',
              };
              await saveUserProfile(prof);
              cp = { ...generateFullPlan(prof), version: 5 };
              await saveCustomPlan(cp);
            }
          }

          setCustomPlan(cp);
          setUserProfile(prof);

          const wHistory = await getWeightHistory();
          setWeightLogs(wHistory);
          setLatestWeight(wHistory.length > 0 ? wHistory[0].weight : (prof?.weight ? parseFloat(prof.weight) : null));

          const { week, day } = calcCurrentWeekDay(start, tw);
          lastAutoSyncDateRef.current = getLocalDateString();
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

  // Roll forward to the active calendar week/day when returning from background on a new day
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextState) => {
      if (nextState !== 'active' || !onboardingComplete || !startDate) return;
      const todayKey = getLocalDateString();
      if (todayKey === lastAutoSyncDateRef.current) return;

      lastAutoSyncDateRef.current = todayKey;
      const { week, day } = calcCurrentWeekDay(startDate, totalWeeks);
      setCurrentWeek(week);
      setCurrentDay(day);
      await loadDayData(week, day);
      await calcStreak();
    });
    return () => subscription.remove();
  }, [onboardingComplete, startDate, totalWeeks]);

  async function loadDayData(week, day) {
    // Bump the load token — any previously in-flight load or mutation that
    // captured an older token will be discarded when it tries to write.
    const token = ++loadTokenRef.current;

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

    // A newer navigate/load has started while we were awaiting — bail out
    // so we don't clobber the fresh slot's state with stale week data.
    if (loadTokenRef.current !== token) return;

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
      const dateStr = getLocalDateString(cursor);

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
    lastAutoSyncDateRef.current = getLocalDateString();
    const { week, day } = calcCurrentWeekDay(date, totalWeeks);
    setCurrentWeek(week);
    setCurrentDay(day);
    await loadDayData(week, day);
  }, [startDate, totalWeeks]);

  // Workout actions
  const toggleExerciseCompletion = useCallback(async (exerciseIndex) => {
    const token = loadTokenRef.current;
    const week = currentWeek;
    const day = currentDay;
    try {
      const current = workoutCompletions[exerciseIndex];
      const isCompleted = current?.completed === 1;
      await toggleExercise(week, day, exerciseIndex, isCompleted);
      const [updated, weekStats] = await Promise.all([
        getWorkoutCompletions(week, day),
        getWeeklyWorkoutStats(week),
      ]);
      // Skip if the user has navigated to a different (week, day) meanwhile.
      if (loadTokenRef.current !== token) return;
      setWorkoutCompletions(updated);
      setWeekCompletionDays(new Set(weekStats.filter(r => r.done > 0).map(r => r.day)));
      await calcStreak();
    } catch (err) {
      console.error('toggleExerciseCompletion error:', err);
    }
  }, [currentWeek, currentDay, workoutCompletions]);

  const updateExerciseSets = useCallback(async (exerciseIndex, sets, autoCompleted = null) => {
    const token = loadTokenRef.current;
    const week = currentWeek;
    const day = currentDay;
    try {
      await updateSets(week, day, exerciseIndex, sets, autoCompleted);
      const [updated, weekStats] = await Promise.all([
        getWorkoutCompletions(week, day),
        getWeeklyWorkoutStats(week),
      ]);
      if (loadTokenRef.current !== token) return;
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
    const token = loadTokenRef.current;
    const week = currentWeek;
    const day = currentDay;
    try {
      await updateLogNote(week, day, exerciseIndex, note);
      const updated = await getWorkoutCompletions(week, day);
      if (loadTokenRef.current !== token) return;
      setWorkoutCompletions(updated);
    } catch (err) {
      console.error('updateExerciseNote error:', err);
    }
  }, [currentWeek, currentDay]);

  // Meal actions
  const toggleMeal = useCallback(async (mealId, itemIndex) => {
    const token = loadTokenRef.current;
    const week = currentWeek;
    const day = currentDay;
    try {
      const key = `${mealId}-${itemIndex}`;
      const current = mealCompletions[key];
      const isCompleted = current?.completed === 1;
      await toggleMealItem(week, day, mealId, itemIndex, isCompleted);
      const updated = await getMealCompletions(week, day);
      if (loadTokenRef.current !== token) return;
      setMealCompletions(updated);
    } catch (err) {
      console.error('toggleMeal error:', err);
    }
  }, [currentWeek, currentDay, mealCompletions]);

  // Water actions
  const updateWater = useCallback(async (glasses) => {
    const token = loadTokenRef.current;
    const week = currentWeek;
    const day = currentDay;
    try {
      await setWaterGlasses(week, day, glasses);
      if (loadTokenRef.current !== token) return;
      setWaterGlassesState(glasses);
    } catch (err) {
      console.error('updateWater error:', err);
    }
  }, [currentWeek, currentDay]);

  // Notes actions
  const saveNote = useCallback(async (note) => {
    const token = loadTokenRef.current;
    const week = currentWeek;
    const day = currentDay;
    try {
      await saveDailyNote(week, day, note);
      const updated = await getDailyNote(week, day);
      if (loadTokenRef.current !== token) return;
      setDailyNoteState(updated);
    } catch (err) {
      console.error('saveNote error:', err);
    }
  }, [currentWeek, currentDay]);

  // Weekly review
  const saveReview = useCallback(async (rating, reflection) => {
    const token = loadTokenRef.current;
    const week = currentWeek;
    try {
      await saveWeeklyReview(week, rating, reflection);
      const updated = await getWeeklyReview(week);
      if (loadTokenRef.current !== token) return;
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
    const rawProfile = data.profile || null;
    let profile = rawProfile;
    let waterTargetVal = data.waterTarget || 12;

    if (rawProfile) {
      const resolvedSplit = rawProfile.split || rawProfile.splitType || 'ppl';
      profile = { ...rawProfile, split: resolvedSplit, splitType: resolvedSplit };
      fullPlan = { ...generateFullPlan(profile), version: 5 };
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

    lastAutoSyncDateRef.current = getLocalDateString();
    const { week, day } = calcCurrentWeekDay(data.startDate, data.totalWeeks || 16);
    setCurrentWeek(week);
    setCurrentDay(day);
    await loadDayData(week, day);
    setOnboardingComplete(true);
  }, [loadWeightData]);

  const updateUserProfile = useCallback(async (newProfile) => {
    const resolvedSplit = newProfile.split || newProfile.splitType || 'ppl';
    const normalizedProfile = { ...newProfile, split: resolvedSplit, splitType: resolvedSplit };
    const fullPlan = { ...generateFullPlan(normalizedProfile), version: 5 };
    await saveUserProfile(normalizedProfile);
    await saveCustomPlan(fullPlan);
    const goalText = normalizedProfile.goalTitle || normalizedProfile.goal || '';
    await setSetting('water_target', String(fullPlan.targets.waterGlasses));
    await setSetting('goal', goalText);

    if (normalizedProfile?.weight) {
      await dbLogWeight(normalizedProfile.weight, 'Profile Updated');
      await loadWeightData();
    }

    setUserProfile(normalizedProfile);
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
    const token = loadTokenRef.current;
    const week = currentWeek;
    const day = currentDay;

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

    await logExerciseSet(week, day, exerciseIndex, setIndex, weight, reps, completed);
    const updatedDaySets = await getAllDaySetLogs(week, day);
    if (loadTokenRef.current !== token) return null;
    const setLogsMap = {};
    (updatedDaySets || []).forEach(s => {
      if (!setLogsMap[s.exercise_index]) setLogsMap[s.exercise_index] = [];
      setLogsMap[s.exercise_index].push(s);
    });
    setDaySetLogs(setLogsMap);
    return (setLogsMap[exerciseIndex] || []).filter(s => s.completed === 1).length;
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
        id: newExercise.id || null,
        name: newExercise.name,
        muscleGroup: newExercise.muscleGroup || null,
        subMuscle: newExercise.subMuscle || null,
        tier: newExercise.tier || 'compound',
        restSec: newExercise.restSec || 90,
        rir: newExercise.rir || '1-2 RIR',
        overloadMethod: newExercise.overloadMethod || 'double_progression',
        instructions: newExercise.instructions || '',
      };
      if (newExercise.duration) {
        exerciseEntry.duration = newExercise.duration;
      } else {
        exerciseEntry.sets = parseInt(newExercise.sets || newExercise.defaultSets, 10) || 3;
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
      // Ensure restoring a backup activates the app into main tabs
      await setSetting('onboarding_complete', '1');
      setOnboardingComplete(true);
      const start = settings.start_date || getLocalDateString();
      const restoredTotalWeeks = parseInt(settings.total_weeks || '16', 10);
      setStartDate(start);
      setWaterTarget(parseInt(settings.water_target || '12', 10));
      setTotalWeeks(restoredTotalWeeks);
      setGoal(settings.goal || '');
      const cp = await getCustomPlan();
      setCustomPlan(cp);
      const prof = await getUserProfile();
      setUserProfile(prof);
      await loadWeightData();
      lastAutoSyncDateRef.current = getLocalDateString();
      const { week, day } = calcCurrentWeekDay(start, restoredTotalWeeks);
      setCurrentWeek(week);
      setCurrentDay(day);
      await loadDayData(week, day);
      await calcStreak();
      return true;
    } catch (err) {
      console.error('restoreBackup error:', err);
      return false;
    }
  }, [loadWeightData]);

  const getEffectiveWorkout = useCallback((week, day) => {
    const phase = getPhase(week);
    const weekInPhase = ((week - 1) % 4) + 1; // 1..4 within the current phase
    const wave = PROGRESSION_WAVES[weekInPhase] || PROGRESSION_WAVES[1];
    const progress = (exs) => (exs || []).map(ex => applyWeekProgression(ex, weekInPhase));

    if (customPlan?.weeklySchedule && customPlan?.workoutPlans) {
      const daySlot = customPlan.weeklySchedule[day];
      if (daySlot) {
        const phasePlan = customPlan.workoutPlans[phase];
        const template = phasePlan?.[daySlot.type] || phasePlan?.[getDayType(day)];
        if (template) {
          return {
            title: template.title || daySlot.label,
            focus: template.focus || daySlot.focus || '',
            exercises: progress(template.exercises),
            isRest: !!daySlot.isRest,
            dayType: daySlot.type,
            dayLabel: daySlot.label,
            dayIcon: daySlot.icon,
            weekInPhase,
            progressionLabel: PROGRESSION_LABELS[weekInPhase],
            progressionWave: wave,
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
          exercises: progress(template.exercises),
          isRest: isRestDay(day),
          dayType,
          weekInPhase,
          progressionLabel: PROGRESSION_LABELS[weekInPhase],
          progressionWave: wave,
        };
      }
    }
    const fallback = getWorkoutForDay(week, day);
    return {
      title: fallback.title,
      exercises: progress(fallback.exercises),
      isRest: isRestDay(day),
      dayType: getDayType(day),
      weekInPhase,
      progressionLabel: PROGRESSION_LABELS[weekInPhase],
      progressionWave: wave,
    };
  }, [customPlan]);

  const getEffectiveDiet = useCallback((dayIndex, targetWeek = currentWeek) => {
    let isRest = isRestDay(dayIndex);
    if (customPlan?.weeklySchedule && customPlan.weeklySchedule[dayIndex]) {
      isRest = !!customPlan.weeklySchedule[dayIndex].isRest;
    }

    const activeGoal = userProfile?.goal || customPlan?.profile?.goal || 'loss';
    const periodization = getDietPeriodization(targetWeek || currentWeek, activeGoal);
    const isMaintenance = periodization.isMaintenance;

    const baseTargets = customPlan?.targets || calculateTargets(userProfile || { weight: 62, goal: activeGoal });
    const activeTargets = isMaintenance
      ? (baseTargets.maintenance || baseTargets.deficit || baseTargets)
      : (baseTargets.deficit || baseTargets);

    let activePlan;
    if (customPlan?.dietPlans) {
      const planKey = isRest ? 'rest' : 'training';
      activePlan = customPlan.dietPlans[planKey] || (isRest ? DIET_PLANS.rest : DIET_PLANS.training);
    } else {
      activePlan = isRest ? DIET_PLANS.rest : DIET_PLANS.training;
    }

    // Scale meal items slightly if in maintenance refeed week (+25% complex carbs)
    const carbScale = isMaintenance ? 1.25 : 1.0;
    const enrichedMeals = (activePlan.meals || []).map(meal => ({
      ...meal,
      items: (meal.items || []).map(item => {
        if (typeof item === 'object' && item !== null) {
          return {
            ...item,
            calories: isMaintenance ? Math.round(item.calories * carbScale) : item.calories,
            carbs: isMaintenance && item.carbs ? Math.round(item.carbs * carbScale) : item.carbs,
            fiber: item.fiber !== undefined ? item.fiber : Math.round(((item.calories || 200) / 1000) * 14 * 10) / 10,
          };
        }
        return item;
      }),
    }));

    return {
      ...activePlan,
      meals: enrichedMeals,
      periodization,
      activeTargets,
      targets: {
        ...activePlan.targets,
        calories: {
          min: Math.round(activeTargets.calories - 50),
          max: Math.round(activeTargets.calories + 50),
          target: activeTargets.calories,
          unit: 'kcal/day',
        },
        protein: {
          min: Math.round(activeTargets.protein - 5),
          max: Math.round(activeTargets.protein + 10),
          target: activeTargets.protein,
          unit: 'g/day',
        },
        carbs: { target: activeTargets.carbs, unit: 'g/day' },
        fats: { target: activeTargets.fats, unit: 'g/day' },
        fiber: { target: activeTargets.fiber, unit: 'g/day' },
      },
    };
  }, [customPlan, userProfile, currentWeek]);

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
