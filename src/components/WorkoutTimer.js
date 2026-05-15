import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING } from '../constants/theme';

const PRESETS = [
  { label: '30s', seconds: 30 },
  { label: '1m', seconds: 60 },
  { label: '2m', seconds: 120 },
  { label: '3m', seconds: 180 },
  { label: '5m', seconds: 300 },
];

export default function WorkoutTimer() {
  const [visible, setVisible] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            setFinished(true);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  function setPreset(secs) {
    clearInterval(intervalRef.current);
    setSeconds(secs);
    setRunning(false);
    setFinished(false);
  }

  function toggle() {
    if (finished) {
      setFinished(false);
      return;
    }
    setRunning(r => !r);
  }

  function reset() {
    clearInterval(intervalRef.current);
    setRunning(false);
    setFinished(false);
    setSeconds(60);
  }

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const pct = finished ? 100 : 0;

  return (
    <>
      <TouchableOpacity style={styles.fab} onPress={() => setVisible(true)}>
        <Ionicons name="timer-outline" size={22} color={THEME.background} />
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>Workout Timer</Text>
              <TouchableOpacity onPress={() => { setVisible(false); reset(); }}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Presets */}
            <View style={styles.presets}>
              {PRESETS.map(p => (
                <TouchableOpacity key={p.label} style={styles.presetBtn} onPress={() => setPreset(p.seconds)}>
                  <Text style={styles.presetText}>{p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Display */}
            <View style={styles.clockWrap}>
              <Text style={[styles.clock, finished && styles.clockDone]}>
                {finished ? 'Done! 🎉' : `${mm}:${ss}`}
              </Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, running && { backgroundColor: THEME.neon }]} />
              </View>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              <TouchableOpacity style={styles.resetBtn} onPress={reset}>
                <Ionicons name="refresh" size={22} color={THEME.textSecondary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.playBtn, running && styles.playBtnPause]}
                onPress={toggle}
              >
                <Ionicons
                  name={finished ? 'checkmark' : running ? 'pause' : 'play'}
                  size={28}
                  color={THEME.background}
                />
              </TouchableOpacity>
              <TouchableOpacity style={styles.resetBtn} onPress={() => setSeconds(s => Math.max(0, s - 10))}>
                <Text style={styles.adjustText}>-10s</Text>
              </TouchableOpacity>
            </View>

            {/* +/- large */}
            <View style={styles.adjustRow}>
              <TouchableOpacity style={styles.adjustBtn} onPress={() => { if (!running) setSeconds(s => Math.max(10, s - 30)); }}>
                <Text style={styles.adjustBtnText}>-30s</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.adjustBtn} onPress={() => { if (!running) setSeconds(s => s + 30); }}>
                <Text style={styles.adjustBtnText}>+30s</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', bottom: 20, right: 20, width: 52, height: 52,
    borderRadius: 26, backgroundColor: THEME.cyan, alignItems: 'center', justifyContent: 'center',
    elevation: 6, shadowColor: THEME.cyan, shadowOpacity: 0.4, shadowRadius: 8,
  },
  overlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  sheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  title: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  presets: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  presetBtn: { flex: 1, padding: 10, backgroundColor: THEME.card, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: THEME.border },
  presetText: { color: THEME.neon, fontSize: FONTS.sm, fontWeight: '600' },
  clockWrap: { alignItems: 'center', marginBottom: SPACING.lg },
  clock: { color: THEME.text, fontSize: 64, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  clockDone: { color: THEME.neon, fontSize: 40 },
  progressTrack: { width: '100%', height: 3, backgroundColor: THEME.border, borderRadius: 2 },
  progressFill: { height: '100%', backgroundColor: THEME.cyan, borderRadius: 2, width: '50%' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: SPACING.lg, marginBottom: SPACING.md },
  playBtn: { width: 64, height: 64, borderRadius: 32, backgroundColor: THEME.neon, alignItems: 'center', justifyContent: 'center' },
  playBtnPause: { backgroundColor: THEME.accent },
  resetBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: THEME.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: THEME.border },
  adjustText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  adjustRow: { flexDirection: 'row', gap: SPACING.sm },
  adjustBtn: { flex: 1, padding: 12, backgroundColor: THEME.card, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: THEME.border },
  adjustBtnText: { color: THEME.textSecondary, fontWeight: '600' },
});
