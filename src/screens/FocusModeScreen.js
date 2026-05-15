import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  Platform, Animated, Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as NavigationBar from 'expo-navigation-bar';
import * as IntentLauncher from 'expo-intent-launcher';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { getWorkoutForDay, DAYS, getPhase, PHASES } from '../data/workoutData';

const KEEP_AWAKE_TAG = 'focus-mode';
const { width } = Dimensions.get('window');

export default function FocusModeScreen({ visible, onClose }) {
  const { currentWeek, currentDay, workoutCompletions } = useApp();

  const [elapsed, setElapsed] = useState(0);
  const [dndStep, setDndStep] = useState('idle'); // idle | prompted | done
  const [pulseAnim] = useState(new Animated.Value(1));

  const intervalRef = useRef(null);
  const startRef = useRef(null);

  const workout = getWorkoutForDay(currentWeek, currentDay);
  const phase = getPhase(currentWeek);
  const phaseColor = PHASES[phase].color;

  const totalExercises = workout.exercises.length;
  const completedExercises = workout.exercises.filter((_, i) => workoutCompletions[i]?.completed === 1).length;
  const pct = totalExercises > 0 ? Math.round((completedExercises / totalExercises) * 100) : 0;

  // Pulse animation for the timer ring
  useEffect(() => {
    if (!visible) return;
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 1800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1800, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [visible]);

  // Timer + keep-awake + immersive mode lifecycle
  useEffect(() => {
    if (visible) {
      startRef.current = Date.now();
      setElapsed(0);
      setDndStep('idle');

      intervalRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
      }, 1000);

      activateKeepAwakeAsync(KEEP_AWAKE_TAG);

      if (Platform.OS === 'android') {
        NavigationBar.setVisibilityAsync('hidden');
        NavigationBar.setBehaviorAsync('overlay-swipe');
        NavigationBar.setBackgroundColorAsync('#000000');
      }
    } else {
      clearInterval(intervalRef.current);
      setElapsed(0);
      setDndStep('idle');
      deactivateKeepAwake(KEEP_AWAKE_TAG);

      if (Platform.OS === 'android') {
        NavigationBar.setVisibilityAsync('visible');
        NavigationBar.setBackgroundColorAsync(THEME.panel);
      }
    }

    return () => clearInterval(intervalRef.current);
  }, [visible]);

  async function openDNDSettings() {
    setDndStep('prompted');
    try {
      // Opens Android's "Do Not Disturb" / Zen Mode settings page
      await IntentLauncher.startActivityAsync(
        IntentLauncher.ActivityAction.NOTIFICATION_POLICY_ACCESS_SETTINGS
      );
      // User returned from settings — assume they enabled it
      setDndStep('done');
    } catch {
      // Fallback: open general sound settings
      try {
        await IntentLauncher.startActivityAsync('android.settings.SOUND_SETTINGS');
      } catch {}
    }
  }

  function formatTime(secs) {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <StatusBar style="light" hidden={Platform.OS === 'android'} />
      <View style={styles.container}>

        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.modeBadge}>
            <View style={styles.modeDot} />
            <Text style={styles.modeLabel}>FOCUS MODE</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.exitBtn} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <Ionicons name="close" size={22} color={THEME.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Today's workout title */}
        <Text style={styles.workoutTitle}>{workout.title}</Text>
        <Text style={styles.workoutSub}>Week {currentWeek} • {DAYS[currentDay]}</Text>

        {/* Timer ring */}
        <View style={styles.timerWrap}>
          <Animated.View style={[styles.timerRing, { borderColor: phaseColor, transform: [{ scale: pulseAnim }] }]}>
            <View style={[styles.timerRingInner, { borderColor: phaseColor + '33' }]}>
              <Text style={styles.timerLabel}>Time in Focus</Text>
              <Text style={[styles.timer, { color: phaseColor }]}>{formatTime(elapsed)}</Text>
            </View>
          </Animated.View>
        </View>

        {/* Workout progress mini-bar */}
        <View style={styles.progressWrap}>
          <Text style={styles.progressText}>{completedExercises}/{totalExercises} exercises done</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: phaseColor }]} />
          </View>
        </View>

        {/* DND Control */}
        <View style={styles.dndCard}>
          <View style={styles.dndHeader}>
            <Ionicons
              name={dndStep === 'done' ? 'notifications-off' : 'notifications-off-outline'}
              size={20}
              color={dndStep === 'done' ? THEME.neon : THEME.orange}
            />
            <Text style={[styles.dndTitle, dndStep === 'done' && { color: THEME.neon }]}>
              {dndStep === 'done' ? 'Do Not Disturb Active' : 'Block Calls & Notifications'}
            </Text>
          </View>

          {dndStep === 'idle' && (
            <>
              <Text style={styles.dndSub}>
                Enable "Total Silence" or "Priority Only" to block all calls and notifications while you train.
              </Text>
              <TouchableOpacity style={styles.dndBtn} onPress={openDNDSettings}>
                <Ionicons name="settings-outline" size={16} color={THEME.background} />
                <Text style={styles.dndBtnText}>Open Do Not Disturb Settings</Text>
              </TouchableOpacity>
            </>
          )}

          {dndStep === 'prompted' && (
            <Text style={styles.dndSub}>
              Enable "Total Silence" in DND settings, then come back here.
            </Text>
          )}

          {dndStep === 'done' && (
            <>
              <Text style={[styles.dndSub, { color: THEME.neon + 'aa' }]}>
                Calls and notifications are silenced. Stay focused — you've got this.
              </Text>
              <TouchableOpacity style={styles.dndBtnSecondary} onPress={openDNDSettings}>
                <Text style={styles.dndBtnSecondaryText}>Open Settings Again</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Active features */}
        <View style={styles.featuresRow}>
          <FeatureChip icon="phone-portrait-outline" label="Screen On" active />
          <FeatureChip icon="eye-off-outline" label="Nav Hidden" active />
          <FeatureChip
            icon="notifications-off-outline"
            label="DND"
            active={dndStep === 'done'}
          />
        </View>

        {/* Motivational tip */}
        <Text style={styles.motiveTip}>
          {getMotiveTip(elapsed)}
        </Text>

        {/* End session */}
        <TouchableOpacity style={styles.endBtn} onPress={onClose}>
          <Ionicons name="exit-outline" size={18} color={THEME.accent} />
          <Text style={styles.endBtnText}>End Focus Session</Text>
        </TouchableOpacity>

      </View>
    </Modal>
  );
}

function FeatureChip({ icon, label, active }) {
  return (
    <View style={[chipStyles.chip, active && chipStyles.chipActive]}>
      <Ionicons name={icon} size={13} color={active ? THEME.neon : THEME.textMuted} />
      <Text style={[chipStyles.label, active && chipStyles.labelActive]}>{label}</Text>
    </View>
  );
}

function getMotiveTip(elapsed) {
  if (elapsed < 60) return 'Starting strong. Distractions can wait.';
  if (elapsed < 300) return 'Great start. Keep your form sharp.';
  if (elapsed < 900) return 'Momentum building. Stay with it.';
  if (elapsed < 1800) return 'You\'re in the zone. Nothing can break this.';
  return 'Elite focus. Your future self thanks you. 🔥';
}

const chipStyles = StyleSheet.create({
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20,
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border,
  },
  chipActive: { borderColor: THEME.neon + '55', backgroundColor: THEME.neon + '14' },
  label: { color: THEME.textMuted, fontSize: FONTS.xs },
  labelActive: { color: THEME.neon },
});

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: '#050505',
    paddingHorizontal: SPACING.lg, paddingTop: 56, paddingBottom: 36,
    alignItems: 'center',
  },

  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    width: '100%', marginBottom: SPACING.sm,
  },
  modeBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  modeDot: {
    width: 8, height: 8, borderRadius: 4, backgroundColor: THEME.neon,
    // Blinking via opacity could be added with Animated if desired
  },
  modeLabel: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: '800', letterSpacing: 2 },
  exitBtn: { padding: 4 },

  workoutTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold', textAlign: 'center' },
  workoutSub: { color: THEME.textSecondary, fontSize: FONTS.sm, marginTop: 2, marginBottom: SPACING.lg },

  timerWrap: { alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
  timerRing: {
    width: 200, height: 200, borderRadius: 100,
    borderWidth: 3, alignItems: 'center', justifyContent: 'center',
  },
  timerRingInner: {
    width: 174, height: 174, borderRadius: 87,
    borderWidth: 1, alignItems: 'center', justifyContent: 'center',
  },
  timerLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, letterSpacing: 1, marginBottom: 4 },
  timer: { fontSize: 44, fontWeight: 'bold', fontVariant: ['tabular-nums'] },

  progressWrap: { width: '100%', marginBottom: SPACING.md },
  progressText: { color: THEME.textSecondary, fontSize: FONTS.xs, marginBottom: 6, textAlign: 'center' },
  progressTrack: { height: 4, backgroundColor: THEME.border, borderRadius: 2 },
  progressFill: { height: '100%', borderRadius: 2 },

  dndCard: {
    width: '100%', backgroundColor: THEME.card, borderRadius: 14,
    padding: SPACING.md, borderWidth: 1, borderColor: THEME.border, marginBottom: SPACING.md,
  },
  dndHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  dndTitle: { color: THEME.orange, fontSize: FONTS.sm, fontWeight: '700' },
  dndSub: { color: THEME.textSecondary, fontSize: FONTS.xs, lineHeight: 18, marginBottom: SPACING.sm },
  dndBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center',
    backgroundColor: THEME.orange, paddingVertical: 12, paddingHorizontal: 16,
    borderRadius: 10,
  },
  dndBtnText: { color: THEME.background, fontWeight: 'bold', fontSize: FONTS.sm },
  dndBtnSecondary: {
    borderWidth: 1, borderColor: THEME.border, paddingVertical: 8,
    paddingHorizontal: 14, borderRadius: 8, alignSelf: 'flex-start',
  },
  dndBtnSecondaryText: { color: THEME.textSecondary, fontSize: FONTS.xs },

  featuresRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },

  motiveTip: {
    color: THEME.textMuted, fontSize: FONTS.sm, textAlign: 'center',
    fontStyle: 'italic', paddingHorizontal: SPACING.md, lineHeight: 20,
    marginBottom: 'auto',
  },

  endBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12,
    borderWidth: 1, borderColor: THEME.accent + '66', backgroundColor: THEME.accent + '14',
    marginTop: SPACING.lg,
  },
  endBtnText: { color: THEME.accent, fontWeight: '600', fontSize: FONTS.md },
});
