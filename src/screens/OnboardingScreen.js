import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { PHASES } from '../data/workoutData';

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [startDate, setStartDate] = useState(getTodayString());
  const [goal, setGoal] = useState('');
  const [dateError, setDateError] = useState('');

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

  function handleNext() {
    if (step === 0) {
      const err = validateDate(startDate);
      if (err) { setDateError(err); return; }
      setDateError('');
      setStep(1);
    } else if (step === 1) {
      setStep(2);
    }
  }

  async function handleStart() {
    await completeOnboarding({ startDate, goal });
  }

  const phases = Object.entries(PHASES);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>🥊</Text>
          <Text style={styles.title}>Workout Tracker</Text>
          <Text style={styles.subtitle}>16-Week Boxing Program</Text>
        </View>

        {/* Step Indicators */}
        <View style={styles.steps}>
          {[0, 1, 2].map(i => (
            <View
              key={i}
              style={[styles.stepDot, step === i && styles.stepDotActive, step > i && styles.stepDotDone]}
            />
          ))}
        </View>

        {/* Step 0: Start Date */}
        {step === 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>When did you start?</Text>
            <Text style={styles.cardSub}>Set your program start date to track your weekly progress accurately.</Text>
            <Text style={styles.label}>Start Date (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.input, dateError ? styles.inputError : null]}
              value={startDate}
              onChangeText={v => { setStartDate(v); setDateError(''); }}
              placeholder="2025-01-01"
              placeholderTextColor={THEME.textMuted}
              keyboardType="numeric"
              maxLength={10}
            />
            {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}
            <Text style={styles.hint}>Entering today's date means you're on Week 1, Day 1.</Text>
          </View>
        )}

        {/* Step 1: Goal */}
        {step === 1 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>What's your goal?</Text>
            <Text style={styles.cardSub}>Optional – write a short goal to keep you motivated.</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={goal}
              onChangeText={setGoal}
              placeholder="e.g. Lose 10kg, build boxing fitness, get stronger..."
              placeholderTextColor={THEME.textMuted}
              multiline
              numberOfLines={3}
              maxLength={200}
            />
            <Text style={styles.hint}>You can skip this step if you prefer.</Text>
          </View>
        )}

        {/* Step 2: Phase Overview */}
        {step === 2 && (
          <View>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Your 16-Week Journey</Text>
              <Text style={styles.cardSub}>Four progressive phases to transform your fitness.</Text>
            </View>
            {phases.map(([num, phase]) => (
              <View key={num} style={[styles.phaseCard, { borderLeftColor: phase.color }]}>
                <View style={styles.phaseHeader}>
                  <Text style={[styles.phaseName, { color: phase.color }]}>{phase.name}</Text>
                  <Text style={styles.phaseWeeks}>{phase.weeks}</Text>
                </View>
                <Text style={styles.phaseFocus}>{phase.focus}</Text>
              </View>
            ))}
            <View style={styles.card}>
              <Text style={styles.weeklySchedule}>Weekly Schedule</Text>
              {['Mon: Upper Strength 💪', 'Tue: Boxing Conditioning 🥊', 'Wed: Lower Body + Core 🦵',
                'Thu: Boxing Skills + HIIT ⚡', 'Fri: Full Body Calisthenics 🔥', 'Sat: Zone 2 + Mobility 🚶', 'Sun: Full Rest 😴'].map((d, i) => (
                <Text key={i} style={styles.scheduleItem}>{d}</Text>
              ))}
            </View>
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttons}>
          {step > 0 && (
            <TouchableOpacity style={styles.backBtn} onPress={() => setStep(s => s - 1)}>
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          )}
          {step < 2 ? (
            <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
              <Text style={styles.nextBtnText}>{step === 1 ? (goal ? 'Next' : 'Skip') : 'Next'}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
              <Text style={styles.startBtnText}>Start Program 🚀</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  scroll: { padding: SPACING.md, paddingBottom: SPACING.xl },
  header: { alignItems: 'center', marginBottom: SPACING.lg, marginTop: SPACING.md },
  logo: { fontSize: 56 },
  title: { color: THEME.neon, fontSize: FONTS.xxl, fontWeight: 'bold', marginTop: 8 },
  subtitle: { color: THEME.textSecondary, fontSize: FONTS.md, marginTop: 4 },
  steps: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: SPACING.lg },
  stepDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: THEME.border },
  stepDotActive: { backgroundColor: THEME.neon, width: 28 },
  stepDotDone: { backgroundColor: THEME.neon + '88' },
  card: { backgroundColor: THEME.card, borderRadius: 12, padding: SPACING.md, marginBottom: SPACING.md },
  cardTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold', marginBottom: 6 },
  cardSub: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: SPACING.md, lineHeight: 20 },
  label: { color: THEME.text, fontSize: FONTS.sm, marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: THEME.panel,
    color: THEME.text,
    borderRadius: 8,
    padding: 12,
    fontSize: FONTS.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  inputError: { borderColor: THEME.accent },
  textArea: { height: 80, textAlignVertical: 'top' },
  errorText: { color: THEME.accent, fontSize: FONTS.xs, marginTop: 4 },
  hint: { color: THEME.textMuted, fontSize: FONTS.xs, marginTop: 8, lineHeight: 18 },
  phaseCard: {
    backgroundColor: THEME.card,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
  },
  phaseHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  phaseName: { fontSize: FONTS.md, fontWeight: 'bold' },
  phaseWeeks: { color: THEME.textSecondary, fontSize: FONTS.xs },
  phaseFocus: { color: THEME.text, fontSize: FONTS.sm },
  weeklySchedule: { color: THEME.neon, fontSize: FONTS.md, fontWeight: 'bold', marginBottom: SPACING.sm },
  scheduleItem: { color: THEME.textSecondary, fontSize: FONTS.sm, paddingVertical: 3 },
  buttons: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  backBtn: {
    flex: 1, padding: 16, borderRadius: 12, borderWidth: 1,
    borderColor: THEME.border, alignItems: 'center',
  },
  backBtnText: { color: THEME.textSecondary, fontSize: FONTS.md, fontWeight: '600' },
  nextBtn: { flex: 2, padding: 16, borderRadius: 12, backgroundColor: THEME.neon, alignItems: 'center' },
  nextBtnText: { color: THEME.background, fontSize: FONTS.md, fontWeight: 'bold' },
  startBtn: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: THEME.neon, alignItems: 'center' },
  startBtnText: { color: THEME.background, fontSize: FONTS.md, fontWeight: 'bold' },
});
