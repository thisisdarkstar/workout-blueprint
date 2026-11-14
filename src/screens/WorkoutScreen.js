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
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { getPhase, isRestDay, DAYS } from '../data/workoutData';
import DayNavigator from '../components/DayNavigator';
import ExerciseItem from '../components/ExerciseItem';
import WaterTracker from '../components/WaterTracker';
import DailyNotes from '../components/DailyNotes';
import WorkoutTimer from '../components/WorkoutTimer';
import WeeklyReview from '../components/WeeklyReview';
import AppIcon from '../components/AppIcon';
import SpeedDialFab from '../components/SpeedDialFab';

const KEEP_AWAKE_TAG = 'focus-mode';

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
  const phaseColor = getEffectivePhases()?.[phase]?.color || THEME.neon;

  const completedCount = (workout?.exercises || []).filter((_, i) => workoutCompletions[i]?.completed === 1).length;
  const totalCount = workout?.exercises?.length || 0;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const animWidth = useRef(new Animated.Value(pct)).current;
  useEffect(() => {
    Animated.timing(animWidth, { toValue: pct, duration: 400, useNativeDriver: false }).start();
  }, [pct]);

  const completionAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (pct === 100 && !isRest) {
      completionAnim.setValue(0);
      Animated.spring(completionAnim, {
        toValue: 1,
        friction: 5,
        tension: 80,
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
      try { await IntentLauncher.startActivityAsync('android.settings.SOUND_SETTINGS'); } catch {}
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
      label: 'Workout Timer',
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
                  {dndStep === 'prompted' ? 'Opening…' : 'Enable DND'}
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
        contentContainerStyle={[styles.scrollContent, isTablet && styles.scrollTablet]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.neon} colors={[THEME.neon]} />}
      >
        {/* Unified Modern Workout Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroHeaderRow}>
            <View style={styles.heroTitleArea}>
              <Text style={styles.heroWorkoutTitle} numberOfLines={1}>
                {isRest ? 'Rest & Recovery' : (workout?.title || 'Workout')}
              </Text>
              <View style={styles.heroMetaRow}>
                <Text style={styles.heroSubtitle}>
                  Week {currentWeek} · {DAYS[currentDay]}
                </Text>
                {workout?.progressionWave && (
                  <View style={[styles.wavePill, { backgroundColor: phaseColor + '18' }]}>
                    <Text style={[styles.wavePillText, { color: phaseColor }]}>
                      {workout.progressionWave.label} · {workout.progressionWave.rpe}
                    </Text>
                  </View>
                )}
              </View>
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
                      backgroundColor: phaseColor,
                    },
                  ]}
                />
              </View>

              <View style={styles.heroStatsRow}>
                <Text style={styles.heroProgressLabel}>
                  <Text style={{ color: phaseColor, fontWeight: '700' }}>{completedCount}</Text> of {totalCount} exercises ({pct}%)
                </Text>

                {completedCount < totalCount ? (
                  <TouchableOpacity style={styles.completeAllChip} onPress={completeAll} activeOpacity={0.7}>
                    <Ionicons name="checkmark-done" size={13} color={THEME.primary} />
                    <Text style={styles.completeAllText}>Complete All</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.allDoneBadge}>
                    <Ionicons name="checkmark-circle" size={13} color={THEME.emerald} />
                    <Text style={styles.allDoneText}>Completed</Text>
                  </View>
                )}
              </View>
            </View>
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

        {(workout?.exercises || []).map((ex, i) => (
          <ExerciseItem
            key={`${currentWeek}-${currentDay}-${i}`}
            exercise={ex}
            index={i}
            total={totalCount}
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
                    outputRange: [0.85, 1],
                  }),
                },
              ],
            },
          ]}>
            <Text style={styles.completedEmoji}>🎉</Text>
            <Text style={styles.completedText}>Workout Complete!</Text>
            <Text style={styles.completedSub}>Week {currentWeek}, {DAYS[currentDay]} done. Keep it up!</Text>
          </Animated.View>
        )}

        <View style={{ height: 90 }} />
      </ScrollView>

      <WaterTracker
        visible={waterVisible}
        onClose={() => setWaterVisible(false)}
        hideFab
      />
      <DailyNotes
        visible={notesVisible}
        onClose={() => setNotesVisible(false)}
        hideFab
      />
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

      {/* Focus Mode Intro Sheet */}
      <Modal
        visible={showFocusIntro}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFocusIntro(false)}
      >
        <View style={styles.introOverlay}>
          <View style={styles.introSheet}>
            <View style={styles.introIcon}>
              <Ionicons name="flash" size={32} color={phaseColor} />
            </View>
            <Text style={styles.introTitle}>Focus Mode</Text>
            <Text style={styles.introSub}>Stay locked in during your workout</Text>

            <View style={styles.introFeatures}>
              {[
                { icon: 'sunny-outline', color: THEME.neon, label: 'Screen stays on', desc: 'No auto-lock during workout' },
                { icon: 'eye-off-outline', color: THEME.cyan, label: 'Nav bar hides', desc: 'More screen space, swipe to reveal' },
                { icon: 'notifications-off-outline', color: THEME.orange, label: 'Enable DND', desc: 'Silence notifications (optional)' },
              ].map(f => (
                <View key={f.label} style={styles.introFeatureRow}>
                  <View style={[styles.introFeatureIcon, { backgroundColor: f.color + '22' }]}>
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
              <Ionicons name="flash" size={18} color={THEME.background} />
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

  heroCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
  },
  heroHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroTitleArea: {
    flex: 1,
    paddingRight: SPACING.sm,
  },
  heroWorkoutTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  heroSubtitle: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '500',
  },
  wavePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  wavePillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.orange + '18',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: THEME.orange + '44',
  },
  streakBadgeText: {
    color: THEME.orange,
    fontSize: 11,
    fontWeight: '700',
  },
  heroProgressSection: {
    marginTop: SPACING.md,
  },
  heroProgressTrack: {
    height: 4,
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
    backgroundColor: THEME.primary + '16',
    borderWidth: 1,
    borderColor: THEME.primary + '44',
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
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  allDoneText: {
    color: THEME.emerald,
    fontSize: 11,
    fontWeight: '700',
  },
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

  // Focus Mode Intro Modal
  introOverlay: { flex: 1, backgroundColor: '#000000cc', justifyContent: 'flex-end' },
  introSheet: {
    backgroundColor: THEME.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: SPACING.lg, paddingBottom: 40, alignItems: 'center',
  },
  introIcon: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: THEME.card, alignItems: 'center', justifyContent: 'center',
    marginBottom: SPACING.md, borderWidth: 1, borderColor: THEME.border,
  },
  introTitle: { color: THEME.text, fontSize: FONTS.xxl, fontWeight: 'bold', marginBottom: 4 },
  introSub: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: SPACING.lg },
  introFeatures: { width: '100%', gap: 12, marginBottom: SPACING.lg },
  introFeatureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  introFeatureIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  introFeatureText: { flex: 1 },
  introFeatureLabel: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600' },
  introFeatureDesc: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 1 },
  introActivateBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    width: '100%', padding: 16, borderRadius: 14, justifyContent: 'center', marginBottom: 10,
  },
  introActivateText: { color: THEME.background, fontSize: FONTS.md, fontWeight: 'bold' },
  introCancelBtn: { padding: 12 },
  introCancelText: { color: THEME.textSecondary, fontSize: FONTS.sm },
});
