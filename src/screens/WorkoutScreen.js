import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as NavigationBar from 'expo-navigation-bar';
import * as IntentLauncher from 'expo-intent-launcher';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { getPhase, isRestDay, DAYS } from '../data/workoutData';
import DayNavigator from '../components/DayNavigator';
import ExerciseItem from '../components/ExerciseItem';
import WaterTracker from '../components/WaterTracker';
import DailyNotes from '../components/DailyNotes';
import WorkoutTimer from '../components/WorkoutTimer';
import WeeklyReview from '../components/WeeklyReview';
import AppIcon from '../components/AppIcon';

const KEEP_AWAKE_TAG = 'focus-mode';

export default function WorkoutScreen() {
  const {
    currentWeek, currentDay, workoutCompletions,
    toggleExerciseCompletion, streak,
    getEffectiveWorkout, getEffectivePhases,
  } = useApp();

  const [focusMode, setFocusMode] = useState(false);
  const [focusElapsed, setFocusElapsed] = useState(0);
  const [dndStep, setDndStep] = useState('idle');

  const intervalRef = useRef(null);
  const startRef = useRef(null);

  const workout = useMemo(
    () => getEffectiveWorkout(currentWeek, currentDay),
    [currentWeek, currentDay, getEffectiveWorkout]
  );
  const isRest = isRestDay(currentDay);
  const phase = getPhase(currentWeek);
  const phaseColor = getEffectivePhases()[phase]?.color || THEME.neon;

  const completedCount = workout.exercises.filter((_, i) => workoutCompletions[i]?.completed === 1).length;
  const totalCount = workout.exercises.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  useEffect(() => {
    if (focusMode) {
      startRef.current = Date.now();
      setFocusElapsed(0);
      setDndStep('idle');
      intervalRef.current = setInterval(() => {
        setFocusElapsed(Math.floor((Date.now() - startRef.current) / 1000));
      }, 1000);
      activateKeepAwakeAsync(KEEP_AWAKE_TAG);
      if (Platform.OS === 'android') {
        NavigationBar.setVisibilityAsync('hidden');
        NavigationBar.setBehaviorAsync('overlay-swipe');
      }
    } else {
      clearInterval(intervalRef.current);
      setFocusElapsed(0);
      deactivateKeepAwake(KEEP_AWAKE_TAG);
      if (Platform.OS === 'android') {
        NavigationBar.setVisibilityAsync('visible');
        NavigationBar.setBackgroundColorAsync(THEME.panel);
      }
    }
    return () => clearInterval(intervalRef.current);
  }, [focusMode]);

  async function openDNDSettings() {
    setDndStep('prompted');
    try {
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.NOTIFICATION_POLICY_ACCESS_SETTINGS
      );
      setDndStep('done');
    } catch {
      try { await IntentLauncher.startActivityAsync('android.settings.SOUND_SETTINGS'); } catch {}
    }
  }

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  async function completeAll() {
    for (let i = 0; i < workout.exercises.length; i++) {
      if (!workoutCompletions[i]?.completed) {
        await toggleExerciseCompletion(i);
      }
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <DayNavigator />

      {focusMode && (
        <View style={[styles.focusBanner, { borderBottomColor: phaseColor + '44' }]}>
          <View style={styles.focusBannerLeft}>
            <View style={[styles.focusDot, { backgroundColor: phaseColor }]} />
            <Text style={[styles.focusModeLabel, { color: phaseColor }]}>FOCUS</Text>
            <Text style={styles.focusTimeText}>{formatTime(focusElapsed)}</Text>
          </View>
          <View style={styles.focusBannerRight}>
            {dndStep !== 'done' ? (
              <TouchableOpacity style={styles.dndChip} onPress={openDNDSettings}>
                <Ionicons name="notifications-off-outline" size={12} color={THEME.orange} />
                <Text style={styles.dndChipText}>
                  {dndStep === 'prompted' ? 'Configuring...' : 'Enable DND'}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.dndChipActive}>
                <Ionicons name="notifications-off" size={12} color={THEME.neon} />
                <Text style={[styles.dndChipText, { color: THEME.neon }]}>DND On</Text>
              </View>
            )}
            <TouchableOpacity style={styles.exitFocusBtn} onPress={() => setFocusMode(false)}>
              <Ionicons name="close" size={14} color={THEME.textSecondary} />
              <Text style={styles.exitFocusText}>Exit</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.statsRow, { marginBottom: SPACING.md }]}>
          <View style={styles.iconContainer}>
            <AppIcon size={48} color={phaseColor} />
          </View>
          <View style={styles.statsRowContent}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: phaseColor }]}>{pct}%</Text>
              <Text style={styles.statLabel}>Done</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{completedCount}/{totalCount}</Text>
              <Text style={styles.statLabel}>Exercises</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: THEME.orange }]}>{streak}</Text>
              <Text style={styles.statLabel}>Streak</Text>
            </View>
          </View>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: phaseColor }]} />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.workoutTitle}>{workout.title}</Text>
          {!isRest && completedCount < totalCount && (
            <TouchableOpacity style={styles.completeAllBtn} onPress={completeAll}>
              <Ionicons name="checkmark-done" size={14} color={THEME.background} />
              <Text style={styles.completeAllText}>All done</Text>
            </TouchableOpacity>
          )}
        </View>

        <WeeklyReview />

        {isRest && (
          <View style={styles.restCard}>
            <Text style={styles.restEmoji}>😴</Text>
            <Text style={styles.restTitle}>Full Rest Day</Text>
            <Text style={styles.restSub}>Recovery is part of the program. Use today to:</Text>
            <View style={styles.restTips}>
              {['Drink 3L of water', 'Eat enough protein', 'Sleep 8+ hours', 'Light walk if you feel like it'].map((tip, i) => (
                <View key={i} style={styles.restTip}>
                  <Ionicons name="checkmark-circle-outline" size={16} color={THEME.neon} />
                  <Text style={styles.restTipText}>{tip}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {workout.exercises.map((ex, i) => (
          <ExerciseItem key={i} exercise={ex} index={i} total={totalCount} />
        ))}

        {pct === 100 && !isRest && (
          <View style={styles.completedBanner}>
            <Text style={styles.completedEmoji}>🎉</Text>
            <Text style={styles.completedText}>Workout Complete!</Text>
            <Text style={styles.completedSub}>Week {currentWeek}, {DAYS[currentDay]} done. Keep it up!</Text>
          </View>
        )}

        <View style={{ height: 200 }} />
      </ScrollView>

      <WaterTracker />
      <DailyNotes />
      <WorkoutTimer />

      <TouchableOpacity
        style={[styles.focusFab, focusMode && { backgroundColor: phaseColor }]}
        onPress={() => setFocusMode(v => !v)}
      >
        <Ionicons name={focusMode ? 'eye' : 'eye-off-outline'} size={22} color={THEME.background} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.md },

  focusBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.md, paddingVertical: 8,
    backgroundColor: THEME.panel, borderBottomWidth: 1,
  },
  focusBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  focusDot: { width: 6, height: 6, borderRadius: 3 },
  focusModeLabel: { fontSize: FONTS.xs, fontWeight: '800', letterSpacing: 1.5 },
  focusTimeText: { color: THEME.text, fontSize: FONTS.sm, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  focusBannerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dndChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    backgroundColor: THEME.orange + '18', borderWidth: 1, borderColor: THEME.orange + '44',
  },
  dndChipActive: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    backgroundColor: THEME.neon + '18', borderWidth: 1, borderColor: THEME.neon + '44',
  },
  dndChipText: { color: THEME.orange, fontSize: 10, fontWeight: '600' },
  exitFocusBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border,
  },
  exitFocusText: { color: THEME.textSecondary, fontSize: 10 },

  statsRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  iconContainer: { paddingLeft: SPACING.xs },
  statsRowContent: { flex: 1, flexDirection: 'row', gap: SPACING.sm },
  statBox: {
    flex: 1, backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    alignItems: 'center', borderWidth: 1, borderColor: THEME.border,
  },
  statValue: { color: THEME.text, fontSize: FONTS.xl, fontWeight: 'bold' },
  statLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  progressTrack: { height: 4, backgroundColor: THEME.border, borderRadius: 2, marginBottom: SPACING.md },
  progressFill: { height: '100%', borderRadius: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  workoutTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold', flex: 1 },
  completeAllBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: THEME.neon, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
  },
  completeAllText: { color: THEME.background, fontSize: FONTS.xs, fontWeight: 'bold' },
  restCard: {
    backgroundColor: THEME.card, borderRadius: 12, padding: SPACING.lg,
    alignItems: 'center', marginBottom: SPACING.md, borderWidth: 1, borderColor: THEME.border,
  },
  restEmoji: { fontSize: 48, marginBottom: 8 },
  restTitle: { color: THEME.text, fontSize: FONTS.xl, fontWeight: 'bold', marginBottom: 6 },
  restSub: { color: THEME.textSecondary, fontSize: FONTS.sm, textAlign: 'center', marginBottom: SPACING.md },
  restTips: { width: '100%', gap: 8 },
  restTip: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  restTipText: { color: THEME.text, fontSize: FONTS.sm },
  completedBanner: {
    backgroundColor: THEME.neon + '18', borderRadius: 12, padding: SPACING.lg,
    alignItems: 'center', borderWidth: 1, borderColor: THEME.neon + '44', marginTop: SPACING.md,
  },
  completedEmoji: { fontSize: 40, marginBottom: 8 },
  completedText: { color: THEME.neon, fontSize: FONTS.xl, fontWeight: 'bold', marginBottom: 4 },
  completedSub: { color: THEME.textSecondary, fontSize: FONTS.sm },
  focusFab: {
    position: 'absolute', bottom: 200, right: 20, width: 52, height: 52,
    borderRadius: 26, backgroundColor: THEME.accent, alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: THEME.accent, shadowOpacity: 0.4, shadowRadius: 8,
  },
});
