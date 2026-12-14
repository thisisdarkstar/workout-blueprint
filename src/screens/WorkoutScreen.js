import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Modal, Animated, RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as NavigationBar from 'expo-navigation-bar';
import * as IntentLauncher from 'expo-intent-launcher';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII } from '../constants/theme';
import { getPhase, isRestDay, DAYS } from '../data/workoutData';
import DayNavigator from '../components/DayNavigator';
import ExerciseItem from '../components/ExerciseItem';
import WaterTracker from '../components/WaterTracker';
import DailyNotes from '../components/DailyNotes';
import WorkoutTimer from '../components/WorkoutTimer';
import WeeklyReview from '../components/WeeklyReview';
import SpeedDialFab from '../components/SpeedDialFab';

const KEEP_AWAKE_TAG = 'focus-mode';

function getMuscleFocusChips(exercises = []) {
  const seen = new Set();
  exercises.forEach(ex => {
    if (ex.duration && !ex.sets) return;
    if (ex.muscleGroup && !seen.has(ex.muscleGroup)) {
      seen.add(ex.muscleGroup);
    }
  });
  return Array.from(seen).slice(0, 4);
}

export default function WorkoutScreen() {
  const {
    currentWeek, currentDay, workoutCompletions,
    toggleExerciseCompletion, streak,
    getEffectiveWorkout, getEffectivePhases,
    dailyNote, waterGlasses, isEffectiveRest,
    reloadDayData,
  } = useApp();

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [focusMode, setFocusMode] = useState(false);
  const [focusElapsed, setFocusElapsed] = useState(0);
  const [dndStep, setDndStep] = useState('idle');
  const [showFocusIntro, setShowFocusIntro] = useState(false);
  const [timerRequest, setTimerRequest] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [waterVisible, setWaterVisible] = useState(false);
  const [notesVisible, setNotesVisible] = useState(false);
  const [timerVisible, setTimerVisible] = useState(false);

  const intervalRef = useRef(null);
  const startRef = useRef(null);

  const workout = useMemo(
    () => getEffectiveWorkout(currentWeek, currentDay),
    [currentWeek, currentDay, getEffectiveWorkout]
  );
  const isRest = workout?.isRest ?? (isEffectiveRest ? isEffectiveRest(currentDay) : isRestDay(currentDay));
  const phase = getPhase(currentWeek);
  const phaseColor = getEffectivePhases()?.[phase]?.color || THEME.primary;

  const muscleChips = useMemo(() => getMuscleFocusChips(workout?.exercises || []), [workout]);
  const completedCount = (workout?.exercises || []).filter((_, i) => workoutCompletions[i]?.completed === 1).length;
  const totalCount = workout?.exercises?.length || 0;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const animWidth = useRef(new Animated.Value(pct)).current;
  useEffect(() => {
    Animated.timing(animWidth, { toValue: pct, duration: 350, useNativeDriver: false }).start();
  }, [pct]);

  const completionAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (pct === 100 && !isRest) {
      completionAnim.setValue(0);
      Animated.spring(completionAnim, {
        toValue: 1,
        friction: 6,
        tension: 85,
        useNativeDriver: true,
      }).start();
    }
  }, [pct, isRest]);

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
      try { await IntentLauncher.startActivityAsync('android.settings.SOUND_SETTINGS'); } catch { }
    }
  }

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  async function completeAll() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    for (let i = 0; i < workout.exercises.length; i++) {
      if (!workoutCompletions[i]?.completed) {
        await toggleExerciseCompletion(i);
      }
    }
  }

  function handleFocusFab() {
    if (focusMode) {
      setFocusMode(false);
    } else {
      setShowFocusIntro(true);
    }
  }

  const hasNote = !!dailyNote?.note;
  const fabActions = useMemo(() => [
    {
      id: 'focus',
      icon: focusMode ? 'flash' : 'flash-outline',
      color: focusMode ? phaseColor : THEME.accent,
      label: focusMode ? 'Exit Focus' : 'Focus Mode',
      onPress: handleFocusFab,
      active: focusMode,
      badge: focusMode ? 'ON' : undefined,
      badgeColor: phaseColor,
    },
    {
      id: 'notes',
      icon: hasNote ? 'document-text' : 'document-text-outline',
      color: THEME.orange,
      label: 'Daily Note',
      onPress: () => setNotesVisible(true),
      active: hasNote,
      badge: hasNote ? '✓' : undefined,
      badgeColor: THEME.orange,
    },
    {
      id: 'water',
      icon: 'water-outline',
      color: THEME.cyan,
      label: 'Water Intake',
      onPress: () => setWaterVisible(true),
      badge: waterGlasses > 0 ? waterGlasses : undefined,
      badgeColor: THEME.neon,
    },
    {
      id: 'timer',
      icon: 'timer-outline',
      color: '#4fc3f7',
      label: 'Rest Timer',
      onPress: () => setTimerVisible(true),
    },
  ], [focusMode, phaseColor, hasNote, waterGlasses]);

  async function onRefresh() {
    setRefreshing(true);
    try {
      if (reloadDayData) await reloadDayData();
    } catch (e) {
      console.warn('WorkoutScreen refresh error:', e);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <DayNavigator />

      {focusMode && (
        <View style={[styles.focusBanner, { borderBottomColor: phaseColor + '33' }]}>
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
                  {dndStep === 'prompted' ? 'Opening…' : 'Enable DND'}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.dndChipActive}>
                <Ionicons name="notifications-off" size={12} color={THEME.primary} />
                <Text style={[styles.dndChipText, { color: THEME.primary }]}>DND On</Text>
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
        contentContainerStyle={[styles.scrollContent, isTablet && styles.scrollTablet]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.primary} colors={[THEME.primary]} />}
      >
        {/* Minimalist Session Summary Header */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeaderRow}>
            <View style={styles.heroTitleArea}>
              <View style={styles.heroTopMeta}>
                <Text style={styles.heroDayText}>{DAYS[currentDay]} · Week {currentWeek}</Text>
                {workout?.progressionWave && !isRest && (
                  <Text style={[styles.heroWaveTag, { color: phaseColor }]}>
                    · {workout.progressionWave.label} ({workout.progressionWave.rpe})
                  </Text>
                )}
              </View>

              <Text style={styles.heroWorkoutTitle} numberOfLines={2}>
                {isRest ? 'Rest & Recovery' : (workout?.title || 'Workout')}
              </Text>

              {!isRest && muscleChips.length > 0 && (
                <View style={styles.chipsRow}>
                  {muscleChips.map(chip => (
                    <View key={chip} style={styles.muscleChip}>
                      <Text style={styles.muscleChipText}>{chip}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {streak > 0 && (
              <View style={styles.streakBadge}>
                <Ionicons name="flame" size={13} color={THEME.orange} />
                <Text style={styles.streakBadgeText}>{streak}d</Text>
              </View>
            )}
          </View>

          {!isRest && totalCount > 0 && (
            <View style={styles.heroProgressSection}>
              <View style={styles.heroProgressTrack}>
                <Animated.View
                  style={[
                    styles.heroProgressFill,
                    {
                      width: animWidth.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                      backgroundColor: pct === 100 ? THEME.emerald : phaseColor,
                    },
                  ]}
                />
              </View>

              <View style={styles.heroStatsRow}>
                <Text style={styles.heroProgressLabel}>
                  <Text style={{ color: pct === 100 ? THEME.emerald : phaseColor, fontWeight: '700' }}>
                    {completedCount}
                  </Text>/{totalCount} completed · {pct}%
                </Text>

                {completedCount < totalCount ? (
                  <TouchableOpacity style={styles.completeAllChip} onPress={completeAll} activeOpacity={0.7}>
                    <Ionicons name="checkmark-done" size={13} color={THEME.primary} />
                    <Text style={styles.completeAllText}>Finish All</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.allDoneBadge}>
                    <Ionicons name="checkmark-circle" size={13} color={THEME.emerald} />
                    <Text style={styles.allDoneText}>Session Done</Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>

        <WeeklyReview />

        {isRest && (
          <View style={styles.restCard}>
            <View style={styles.restIconCircle}>
              <Ionicons name="moon-outline" size={24} color={THEME.accent} />
            </View>
            <Text style={styles.restTitle}>Scheduled Recovery Day</Text>
            <Text style={styles.restSub}>
              Muscle growth happens during sleep and recovery between training cycles.
            </Text>
            <View style={styles.restTips}>
              {[
                { icon: 'water-outline', text: 'Hit 3.0+ L hydration target' },
                { icon: 'nutrition-outline', text: 'Meet daily protein & fiber targets' },
                { icon: 'bed-outline', text: 'Aim for 8+ hours quality sleep' },
                { icon: 'walk-outline', text: 'Optional 8,000-10,000 easy Zone 2 steps' },
              ].map((tip, i) => (
                <View key={i} style={[styles.restTip, i < 3 && styles.restTipBorder]}>
                  <Ionicons name={tip.icon} size={16} color={THEME.primary} />
                  <Text style={styles.restTipText}>{tip.text}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {(workout?.exercises || []).map((ex, i) => (
          <ExerciseItem
            key={`${currentWeek}-${currentDay}-${i}`}
            exercise={ex}
            index={i}
            total={totalCount}
            isRestDay={isRest}
            onTimer={setTimerRequest}
          />
        ))}

        {pct === 100 && !isRest && (
          <Animated.View style={[
            styles.completedBanner,
            {
              opacity: completionAnim,
              transform: [
                {
                  scale: completionAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.92, 1],
                  }),
                },
              ],
            },
          ]}>
            <Ionicons name="checkmark-done-circle" size={32} color={THEME.emerald} style={{ marginBottom: 6 }} />
            <Text style={styles.completedText}>Workout Complete</Text>
            <Text style={styles.completedSub}>
              Week {currentWeek} · {DAYS[currentDay]} logged cleanly. Recover well!
            </Text>
          </Animated.View>
        )}

        <View style={{ height: 90 }} />
      </ScrollView>

      <WaterTracker visible={waterVisible} onClose={() => setWaterVisible(false)} hideFab />
      <DailyNotes visible={notesVisible} onClose={() => setNotesVisible(false)} hideFab />
      <WorkoutTimer
        timerRequest={timerRequest}
        onTimerHandled={() => setTimerRequest(null)}
        visible={timerVisible}
        onClose={() => setTimerVisible(false)}
        onOpen={() => setTimerVisible(true)}
        hideFab
      />

      <SpeedDialFab
        actions={fabActions}
        hasActiveIndicator={focusMode}
        mainColor={phaseColor}
      />

      {/* Focus Mode Sheet */}
      <Modal
        visible={showFocusIntro}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFocusIntro(false)}
      >
        <View style={styles.introOverlay}>
          <View style={styles.introSheet}>
            <View style={styles.introIcon}>
              <Ionicons name="flash" size={28} color={phaseColor} />
            </View>
            <Text style={styles.introTitle}>Focus Mode</Text>
            <Text style={styles.introSub}>Stay locked in between every set</Text>

            <View style={styles.introFeatures}>
              {[
                { icon: 'sunny-outline', color: THEME.primary, label: 'Screen stays awake', desc: 'No auto-lock during your session' },
                { icon: 'eye-off-outline', color: THEME.cyan, label: 'Fullscreen distraction-free', desc: 'Hides system bar while training' },
                { icon: 'notifications-off-outline', color: THEME.orange, label: 'Optional DND shortcut', desc: 'Silence alerts cleanly' },
              ].map(f => (
                <View key={f.label} style={styles.introFeatureRow}>
                  <View style={[styles.introFeatureIcon, { backgroundColor: f.color + '18' }]}>
                    <Ionicons name={f.icon} size={18} color={f.color} />
                  </View>
                  <View style={styles.introFeatureText}>
                    <Text style={styles.introFeatureLabel}>{f.label}</Text>
                    <Text style={styles.introFeatureDesc}>{f.desc}</Text>
                  </View>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.introActivateBtn, { backgroundColor: phaseColor }]}
              onPress={() => { setShowFocusIntro(false); setFocusMode(true); }}
            >
              <Ionicons name="flash" size={17} color="#08090d" />
              <Text style={styles.introActivateText}>Activate Focus Mode</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.introCancelBtn} onPress={() => setShowFocusIntro(false)}>
              <Text style={styles.introCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.md, paddingBottom: 130 },
  scrollTablet: { maxWidth: 720, alignSelf: 'center', width: '100%' },

  focusBanner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: SPACING.md, paddingVertical: 8,
    backgroundColor: THEME.panel, borderBottomWidth: 1,
  },
  focusBannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  focusDot: { width: 6, height: 6, borderRadius: 3 },
  focusModeLabel: { fontSize: FONTS.xs, fontWeight: '800', letterSpacing: 1.5 },
  focusTimeText: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '700', fontVariant: ['tabular-nums'] },
  focusBannerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dndChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    backgroundColor: THEME.orange + '16', borderWidth: 1, borderColor: THEME.orange + '33',
  },
  dndChipActive: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    backgroundColor: THEME.primary + '16', borderWidth: 1, borderColor: THEME.primary + '33',
  },
  dndChipText: { color: THEME.orange, fontSize: 10, fontWeight: '600' },
  exitFocusBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.cardBorder,
  },
  exitFocusText: { color: THEME.textSecondary, fontSize: 10 },

  heroCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  heroTitleArea: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  heroTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
    marginBottom: 3,
  },
  heroDayText: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  heroWaveTag: {
    fontSize: 11,
    fontWeight: '700',
  },
  heroWorkoutTitle: {
    color: THEME.text,
    fontSize: FONTS.xl,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  muscleChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  muscleChipText: {
    color: THEME.textSecondary,
    fontSize: 10.5,
    fontWeight: '600',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.orange + '14',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: THEME.orange + '33',
  },
  streakBadgeText: {
    color: THEME.orange,
    fontSize: 11,
    fontWeight: '700',
  },
  heroProgressSection: {
    marginTop: 14,
  },
  heroProgressTrack: {
    height: 3.5,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  heroProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  heroStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  heroProgressLabel: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  completeAllChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.primary + '14',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  completeAllText: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  allDoneBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.emerald + '16',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  allDoneText: {
    color: THEME.emerald,
    fontSize: 11,
    fontWeight: '700',
  },
  restCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  restIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: THEME.accent + '14',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  restTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: '700', marginBottom: 4 },
  restSub: { color: THEME.textSecondary, fontSize: FONTS.xs, textAlign: 'center', marginBottom: SPACING.md, lineHeight: 18 },
  restTips: { width: '100%' },
  restTip: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  restTipBorder: { borderBottomWidth: 1, borderBottomColor: THEME.borderSubtle },
  restTipText: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '500' },

  completedBanner: {
    backgroundColor: THEME.emerald + '12',
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.emerald + '33',
    marginTop: SPACING.sm,
  },
  completedText: { color: THEME.emerald, fontSize: FONTS.lg, fontWeight: '800', marginBottom: 4 },
  completedSub: { color: THEME.textSecondary, fontSize: FONTS.xs, textAlign: 'center' },

  introOverlay: { flex: 1, backgroundColor: '#000000cc', justifyContent: 'flex-end' },
  introSheet: {
    backgroundColor: THEME.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: SPACING.lg, paddingBottom: 38, alignItems: 'center',
  },
  introIcon: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: THEME.card, alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.sm, borderWidth: 1, borderColor: THEME.cardBorder,
  },
  introTitle: { color: THEME.text, fontSize: FONTS.xl, fontWeight: '800', marginBottom: 4 },
  introSub: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: SPACING.lg },
  introFeatures: { width: '100%', gap: 12, marginBottom: SPACING.lg },
  introFeatureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  introFeatureIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  introFeatureText: { flex: 1 },
  introFeatureLabel: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600' },
  introFeatureDesc: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 1 },
  introActivateBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    width: '100%', padding: 15, borderRadius: RADII.md, justifyContent: 'center', marginBottom: 8,
  },
  introActivateText: { color: '#08090d', fontSize: FONTS.md, fontWeight: '800' },
  introCancelBtn: { padding: 10 },
  introCancelText: { color: THEME.textSecondary, fontSize: FONTS.sm },
});
