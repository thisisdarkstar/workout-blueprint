import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  Animated, PanResponder, useWindowDimensions,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, SPACING, SHADOWS, RADII } from '../constants/theme';
import { setSoundsEnabled, playTick, playPhase, playFinish } from '../utils/sounds';

const PRESETS = [
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '2m', seconds: 120 },
  { label: '3m', seconds: 180 },
  { label: '5m', seconds: 300 },
];

// Parse duration string: "5 min" → 300, "30 sec" → 30, "30 sec work / 20 sec rest" → {work:30,rest:20}
function parseTimeValue(value, unit) {
  const num = parseFloat(value);
  if (unit.startsWith('hr')) return num * 3600;
  if (unit.startsWith('min')) return num * 60;
  return num;
}

function parseDuration(str) {
  if (!str) return { type: 'countdown', total: 60 };
  const lower = str.toLowerCase();

  // HIIT pattern: "X sec work / Y sec rest"
  const hiit = lower.match(/(\d+)\s*sec\s+work\s*\/\s*(\d+)\s*sec\s+rest/);
  if (hiit) return { type: 'hiit', work: parseInt(hiit[1]), rest: parseInt(hiit[2]) };

  // Rounds pattern: "8 rounds x 2 min" → rounds × per-round duration
  const rounds = lower.match(/(\d+)\s*rounds?\s*[x×]\s*(\d+\.?\d*)\s*(hrs?|min|sec)/);
  if (rounds) return { type: 'countdown', total: Math.round(parseInt(rounds[1]) * parseTimeValue(rounds[2], rounds[3])) };

  // Range pattern: "15-20 min", "7.5-9 hrs" → use the upper bound
  const range = lower.match(/(\d+\.?\d*)\s*-\s*(\d+\.?\d*)\s*(hrs?|min|sec)/);
  if (range) return { type: 'countdown', total: Math.round(parseTimeValue(range[2], range[3])) };

  const mins = lower.match(/(\d+\.?\d*)\s*min/);
  if (mins) return { type: 'countdown', total: Math.round(parseFloat(mins[1]) * 60) };
  const secs = lower.match(/(\d+)\s*sec/);
  if (secs) return { type: 'countdown', total: parseInt(secs[1]) };
  const hrs = lower.match(/(\d+\.?\d*)\s*hrs?/);
  if (hrs) return { type: 'countdown', total: Math.round(parseFloat(hrs[1]) * 3600) };

  return { type: 'countdown', total: 60 };
}

const RING_R = 90;
const RING_CIRC = 2 * Math.PI * RING_R;

function RingTimer({ seconds, total, color }) {
  const pct = total > 0 ? seconds / total : 0;
  const dash = pct * RING_CIRC;
  return (
    <Svg width={220} height={220} style={styles.ring}>
      {/* Track */}
      <Circle cx={110} cy={110} r={RING_R} stroke={THEME.border} strokeWidth={10} fill="none" />
      {/* Fill */}
      <Circle
        cx={110} cy={110} r={RING_R}
        stroke={color}
        strokeWidth={10}
        fill="none"
        strokeDasharray={`${dash} ${RING_CIRC}`}
        strokeDashoffset={0}
        strokeLinecap="round"
        transform="rotate(-90 110 110)"
      />
    </Svg>
  );
}

export default function WorkoutTimer({
  timerRequest,
  onTimerHandled,
  visible: controlledVisible,
  onClose,
  onOpen,
  hideFab = false,
}) {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const dimRef = useRef({ width: windowWidth, height: windowHeight });
  dimRef.current = { width: windowWidth, height: windowHeight };

  const [internalVisible, setInternalVisible] = useState(false);
  const isControlled = controlledVisible !== undefined;
  const visible = isControlled ? controlledVisible : internalVisible;

  const [mode, setMode] = useState({ type: 'countdown', total: 60 }); // parsed mode
  const [seconds, setSeconds] = useState(60);
  const [totalSeconds, setTotalSeconds] = useState(60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  // HIIT state
  const [hiitPhase, setHiitPhase] = useState('work'); // 'work' | 'rest'
  const [hiitRound, setHiitRound] = useState(1);

  const intervalRef = useRef(null);

  // ── Draggable Card PanResponder ──────────────────────────────────────────
  const cardPan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const cardOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const id = cardPan.addListener(val => {
      cardOffset.current = val;
    });
    return () => cardPan.removeListener(id);
  }, []);

  const cardPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 3 || Math.abs(gestureState.dy) > 3;
      },
      onPanResponderGrant: () => {
        cardPan.setOffset({
          x: cardOffset.current.x,
          y: cardOffset.current.y,
        });
        cardPan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: cardPan.x, dy: cardPan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: () => {
        cardPan.flattenOffset();
        const maxMoveX = dimRef.current.width * 0.35;
        const maxMoveY = dimRef.current.height * 0.35;
        const clampedX = Math.max(-maxMoveX, Math.min(maxMoveX, cardOffset.current.x));
        const clampedY = Math.max(-maxMoveY, Math.min(maxMoveY, cardOffset.current.y));

        if (clampedX !== cardOffset.current.x || clampedY !== cardOffset.current.y) {
          Animated.spring(cardPan, {
            toValue: { x: clampedX, y: clampedY },
            friction: 7,
            tension: 50,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  // ── Draggable Floating Mini-Bar PanResponder ─────────────────────────────
  const floatingPan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const floatingOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const id = floatingPan.addListener(val => {
      floatingOffset.current = val;
    });
    return () => floatingPan.removeListener(id);
  }, []);

  const floatingPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6;
      },
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6;
      },
      onPanResponderGrant: () => {
        floatingPan.setOffset({
          x: floatingOffset.current.x,
          y: floatingOffset.current.y,
        });
        floatingPan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: floatingPan.x, dy: floatingPan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: () => {
        floatingPan.flattenOffset();
        const maxMoveX = Math.max(0, dimRef.current.width - 120);
        const maxMoveY = dimRef.current.height * 0.75;
        const clampedX = Math.max(-10, Math.min(maxMoveX, floatingOffset.current.x));
        const clampedY = Math.max(-maxMoveY, Math.min(60, floatingOffset.current.y));

        if (clampedX !== floatingOffset.current.x || clampedY !== floatingOffset.current.y) {
          Animated.spring(floatingPan, {
            toValue: { x: clampedX, y: clampedY },
            friction: 7,
            tension: 50,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  // Sync sound toggle with the shared sound module
  useEffect(() => {
    setSoundsEnabled(soundOn);
  }, [soundOn]);

  // Handle incoming timer request from ExerciseItem
  useEffect(() => {
    if (timerRequest != null) {
      const raw = typeof timerRequest === 'object' ? timerRequest.duration : timerRequest;
      const shouldAutoStart = typeof timerRequest === 'object' ? !!timerRequest.autoStart : false;
      const parsed = parseDuration(raw);
      applyMode(parsed);
      if (shouldAutoStart) {
        setRunning(true);
      }
      if (isControlled) {
        onOpen ? onOpen() : setInternalVisible(true);
      } else {
        setInternalVisible(true);
      }
      onTimerHandled?.();
    }
  }, [timerRequest]);

  function applyMode(parsed) {
    clearInterval(intervalRef.current);
    setRunning(false);
    setFinished(false);
    setMode(parsed);
    if (parsed.type === 'hiit') {
      setHiitPhase('work');
      setHiitRound(1);
      setSeconds(parsed.work);
      setTotalSeconds(parsed.work);
    } else {
      setSeconds(parsed.total);
      setTotalSeconds(parsed.total);
    }
  }

  function setPreset(secs) {
    applyMode({ type: 'countdown', total: secs });
  }

  useEffect(() => {
    if (running && seconds > 0) {
      intervalRef.current = setInterval(() => {
        playTick();
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            if (mode.type === 'hiit') {
              playPhase();
              setHiitPhase(p => {
                const next = p === 'work' ? 'rest' : 'work';
                const nextSecs = next === 'work' ? mode.work : mode.rest;
                if (next === 'work') setHiitRound(r => r + 1);
                setTotalSeconds(nextSecs);
                setSeconds(nextSecs);
                return next;
              });
              return 0;
            } else {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              playFinish();
              setRunning(false);
              setFinished(true);
              return 0;
            }
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode, hiitPhase]);

  function toggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (finished) { setFinished(false); return; }
    setRunning(r => !r);
  }

  function reset() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearInterval(intervalRef.current);
    setRunning(false);
    setFinished(false);
    if (mode.type === 'hiit') {
      setHiitPhase('work');
      setHiitRound(1);
      setSeconds(mode.work);
      setTotalSeconds(mode.work);
    } else {
      setSeconds(mode.total);
      setTotalSeconds(mode.total);
    }
  }

  function handleClose() {
    // Keep timer ticking in background if active!
    if (!running && (finished || seconds === totalSeconds)) {
      reset();
    }
    if (isControlled) {
      onClose?.();
    } else {
      setInternalVisible(false);
    }
  }

  function handleFullStop() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    clearInterval(intervalRef.current);
    setRunning(false);
    reset();
    if (isControlled) {
      onClose?.();
    } else {
      setInternalVisible(false);
    }
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  const isHiit = mode.type === 'hiit';
  const ringColor = finished
    ? THEME.neon
    : isHiit
      ? hiitPhase === 'work' ? THEME.accent : THEME.neon
      : running ? THEME.neon : THEME.cyan;

  return (
    <>
      {!hideFab && (
        <TouchableOpacity style={styles.fab} onPress={() => (isControlled ? onOpen?.() : setInternalVisible(true))}>
          <Ionicons name="timer-outline" size={22} color={THEME.background} />
        </TouchableOpacity>
      )}

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
        statusBarTranslucent
      >
        <View style={styles.overlay}>
          {/* Tap outside to minimize */}
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={handleClose}
          />

          <Animated.View
            style={[
              styles.card,
              {
                transform: [
                  { translateX: cardPan.x },
                  { translateY: cardPan.y },
                ],
              },
            ]}
          >
            {/* Top Draggable Area */}
            <View {...cardPanResponder.panHandlers} style={styles.dragHandleArea}>
              <View style={styles.dragPill} />
              <View style={styles.dragHintRow}>
                <Ionicons name="move-outline" size={12} color={THEME.textMuted} />
                <Text style={styles.dragHintText}>Drag to move anywhere</Text>
              </View>
            </View>

            <View style={styles.header}>
              <Text style={styles.title}>
                {isHiit ? `HIIT Timer · Round ${hiitRound}` : 'Workout Timer'}
              </Text>
              <View style={styles.headerBtns}>
                <TouchableOpacity onPress={() => setSoundOn(s => !s)} style={styles.headerIconBtn}>
                  <Ionicons name={soundOn ? 'volume-high' : 'volume-mute'} size={20} color={soundOn ? THEME.neon : THEME.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleClose} style={styles.headerIconBtn}>
                  <Ionicons name="contract-outline" size={20} color={THEME.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleFullStop} style={styles.headerIconBtn}>
                  <Ionicons name="close" size={22} color={THEME.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Presets — only for non-HIIT */}
            {!isHiit && (
              <View style={styles.presets}>
                {PRESETS.map(p => (
                  <TouchableOpacity key={p.label} style={styles.presetBtn} onPress={() => setPreset(p.seconds)}>
                    <Text style={styles.presetText}>{p.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* HIIT phase badge */}
            {isHiit && (
              <View style={[styles.hiitBadge, { backgroundColor: hiitPhase === 'work' ? THEME.accent + '22' : THEME.neon + '22', borderColor: hiitPhase === 'work' ? THEME.accent : THEME.neon }]}>
                <Text style={[styles.hiitBadgeText, { color: hiitPhase === 'work' ? THEME.accent : THEME.neon }]}>
                  {hiitPhase === 'work' ? '🥊 WORK' : '😮‍💨 REST'}
                </Text>
              </View>
            )}

            {/* Circular ring + time */}
            <View style={styles.ringWrap}>
              <RingTimer seconds={seconds} total={totalSeconds} color={ringColor} />
              <View style={styles.ringCenter}>
                {finished ? (
                  <Text style={styles.doneText}>Done! 🎉</Text>
                ) : (
                  <Text style={[styles.clock, { color: ringColor }]}>{mm}:{ss}</Text>
                )}
              </View>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              <TouchableOpacity style={styles.sideBtn} onPress={reset}>
                <Ionicons name="refresh" size={22} color={THEME.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.playBtn, { backgroundColor: ringColor }]}
                onPress={toggle}
              >
                <Ionicons
                  name={finished ? 'checkmark' : running ? 'pause' : 'play'}
                  size={30}
                  color={THEME.background}
                />
              </TouchableOpacity>
              {!isHiit && (
                <TouchableOpacity style={styles.sideBtn} onPress={() => { if (!running) setSeconds(s => Math.max(10, s - 10)); }}>
                  <Text style={styles.sideBtnText}>-10s</Text>
                </TouchableOpacity>
              )}
              {isHiit && <View style={styles.sideBtn} />}
            </View>

            {/* Adjust row — only for countdown */}
            {!isHiit && (
              <View style={styles.adjustRow}>
                <TouchableOpacity style={styles.adjustBtn} onPress={() => { if (!running) setSeconds(s => Math.max(10, s - 30)); }}>
                  <Text style={styles.adjustBtnText}>−30s</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.adjustBtn} onPress={() => { if (!running) setSeconds(s => s + 30); }}>
                  <Text style={styles.adjustBtnText}>+30s</Text>
                </TouchableOpacity>
              </View>
            )}
          </Animated.View>
        </View>
      </Modal>

      {/* Minimized Draggable Floating Timer Bar */}
      {!visible && (running || (seconds > 0 && seconds < totalSeconds)) && (
        <Animated.View
          style={[
            styles.floatingBar,
            {
              transform: [
                { translateX: floatingPan.x },
                { translateY: floatingPan.y },
              ],
            },
          ]}
          {...floatingPanResponder.panHandlers}
        >
          <View style={styles.floatingGrip}>
            <Ionicons name="reorder-two" size={18} color={THEME.textMuted} />
          </View>

          <TouchableOpacity
            style={styles.floatingContent}
            onPress={() => (isControlled ? onOpen?.() : setInternalVisible(true))}
            activeOpacity={0.8}
          >
            <View style={[styles.floatingDot, { backgroundColor: ringColor }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.floatingTitle} numberOfLines={1}>
                {isHiit ? `HIIT R${hiitRound} · ${hiitPhase.toUpperCase()}` : 'Workout Timer'}
              </Text>
              <Text style={[styles.floatingClock, { color: ringColor }]}>
                {mm}:{ss}
              </Text>
            </View>
            <Ionicons name="expand-outline" size={16} color={THEME.textSecondary} style={{ marginRight: 6 }} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.floatingActionBtn, { backgroundColor: ringColor }]} onPress={toggle}>
            <Ionicons name={running ? 'pause' : 'play'} size={16} color={THEME.background} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.floatingCloseBtn} onPress={handleFullStop}>
            <Ionicons name="close" size={18} color={THEME.textSecondary} />
          </TouchableOpacity>
        </Animated.View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', bottom: 16, right: 20, width: 52, height: 52,
    borderRadius: 26, backgroundColor: THEME.cyan, alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: THEME.cyan, shadowOpacity: 0.4, shadowRadius: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  card: {
    width: '100%',
    maxWidth: 370,
    backgroundColor: THEME.panel,
    borderRadius: RADII.xl,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    paddingTop: 8,
    borderWidth: 1.5,
    borderColor: THEME.border,
    ...SHADOWS.lg,
  },
  dragHandleArea: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 4,
  },
  dragPill: {
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: THEME.border,
    marginBottom: 4,
  },
  dragHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dragHintText: {
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  headerBtns: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerIconBtn: { padding: 4 },
  title: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  presets: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  presetBtn: { flex: 1, paddingVertical: 14, paddingHorizontal: 10, backgroundColor: THEME.card, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: THEME.border },
  presetText: { color: THEME.neon, fontSize: FONTS.md, fontWeight: '700' },
  hiitBadge: {
    alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, marginBottom: SPACING.sm,
  },
  hiitBadgeText: { fontSize: FONTS.md, fontWeight: '800', letterSpacing: 1 },
  ringWrap: { alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  ring: {},
  ringCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  clock: { fontSize: 52, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  doneText: { color: THEME.neon, fontSize: 28, fontWeight: 'bold' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.xl, marginBottom: SPACING.md },
  playBtn: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  sideBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: THEME.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: THEME.border },
  sideBtnText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  adjustRow: { flexDirection: 'row', gap: SPACING.sm },
  adjustBtn: { flex: 1, padding: 12, backgroundColor: THEME.card, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: THEME.border },
  adjustBtnText: { color: THEME.textSecondary, fontWeight: '600' },

  // Floating Minimized Bar
  floatingBar: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 80, // leaves room for SpeedDial FAB
    backgroundColor: THEME.panel,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: THEME.neon + '66',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    zIndex: 99,
  },
  floatingContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  floatingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  floatingTitle: {
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  floatingClock: {
    fontSize: FONTS.sm,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  floatingActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  floatingCloseBtn: {
    padding: 4,
  },
  floatingGrip: {
    paddingRight: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
