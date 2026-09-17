import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput,
} from 'react-native';
import ConfirmModal from '../ConfirmModal';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING } from '../../constants/theme';
import { DAY_TYPES, getDayType, WORKOUT_PLANS as DEFAULT_WORKOUT_PLANS } from '../../data/workoutData';

function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ExercisesTab({
  workoutPlans,
  setWorkoutPlans,
  weeklySchedule,
  setWeeklySchedule,
}) {
  const [selectedPhase, setSelectedPhase] = useState(1);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [removeExerciseIdx, setRemoveExerciseIdx] = useState(null);

  // Build day list dynamically from active weekly schedule (or fallback to default DAY_TYPES)
  const dayList = (weeklySchedule && Array.isArray(weeklySchedule) && weeklySchedule.length === 7)
    ? weeklySchedule.map((slot, i) => ({
        dayIndex: i,
        dayShort: SHORT_DAYS[i],
        dayFull: DAYS_OF_WEEK[i],
        type: slot.type,
        label: slot.label,
        icon: slot.icon || (slot.isRest ? '😴' : '💪'),
        isRest: !!slot.isRest,
      }))
    : DAY_TYPES.map((dt, i) => ({
        dayIndex: i,
        dayShort: SHORT_DAYS[i],
        dayFull: DAYS_OF_WEEK[i],
        type: dt.type,
        label: dt.label,
        icon: dt.icon,
        isRest: dt.type === 'fullRest',
      }));

  const currentDaySlot = dayList[selectedDayIdx] || dayList[0];
  const dayType = currentDaySlot.type;
  const phasePlan = workoutPlans[selectedPhase] || {};

  // Resolve workout entry with multi-tier fallback
  let resolvedKey = dayType;
  let currentWorkout = phasePlan[resolvedKey];

  // Fallback 1: Legacy getDayType (e.g. 'upper', 'boxing')
  if (!currentWorkout) {
    const legacyKey = getDayType(selectedDayIdx);
    if (phasePlan[legacyKey]) {
      resolvedKey = legacyKey;
      currentWorkout = phasePlan[legacyKey];
    }
  }

  // Fallback 2: Case-insensitive match on phasePlan keys
  if (!currentWorkout) {
    const matchingKey = Object.keys(phasePlan).find(
      k => k.toLowerCase() === dayType.toLowerCase()
    );
    if (matchingKey) {
      resolvedKey = matchingKey;
      currentWorkout = phasePlan[matchingKey];
    }
  }

  // Fallback 3: Default workout plans if phasePlan was missing this day
  if (!currentWorkout) {
    const legacyKey = getDayType(selectedDayIdx);
    const defaultTemplate = DEFAULT_WORKOUT_PLANS[selectedPhase]?.[dayType] || DEFAULT_WORKOUT_PLANS[selectedPhase]?.[legacyKey];
    if (defaultTemplate) {
      currentWorkout = defaultTemplate;
      resolvedKey = dayType;
    }
  }

  const exercises = currentWorkout?.exercises || [];
  const workoutTitle = currentWorkout?.title || currentDaySlot.label || '';

  function updateTitle(val) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      if (!next[selectedPhase]) next[selectedPhase] = {};
      if (!next[selectedPhase][resolvedKey]) {
        next[selectedPhase][resolvedKey] = { title: '', exercises: deepCopy(exercises) };
      }
      next[selectedPhase][resolvedKey].title = val;
      return next;
    });

    if (setWeeklySchedule) {
      setWeeklySchedule(prev => {
        if (!prev || !prev[selectedDayIdx]) return prev;
        const next = deepCopy(prev);
        next[selectedDayIdx].label = val;
        return next;
      });
    }
  }

  function updateExercise(idx, field, val) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      if (!next[selectedPhase]) next[selectedPhase] = {};
      if (!next[selectedPhase][resolvedKey]) {
        next[selectedPhase][resolvedKey] = { title: workoutTitle, exercises: deepCopy(exercises) };
      }
      if (next[selectedPhase][resolvedKey].exercises[idx]) {
        next[selectedPhase][resolvedKey].exercises[idx][field] = val;
      }
      return next;
    });
  }

  function toggleExerciseType(idx) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      if (!next[selectedPhase]) next[selectedPhase] = {};
      if (!next[selectedPhase][resolvedKey]) {
        next[selectedPhase][resolvedKey] = { title: workoutTitle, exercises: deepCopy(exercises) };
      }
      const ex = next[selectedPhase][resolvedKey].exercises[idx];
      if (!ex) return next;
      if (ex.duration !== undefined) {
        delete ex.duration;
        ex.sets = 3;
        ex.reps = '10';
      } else {
        delete ex.sets;
        delete ex.reps;
        ex.duration = '30 sec';
      }
      return next;
    });
  }

  function addExercise() {
    const newIdx = exercises.length;
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      if (!next[selectedPhase]) next[selectedPhase] = {};
      if (!next[selectedPhase][resolvedKey]) {
        next[selectedPhase][resolvedKey] = { title: workoutTitle || currentDaySlot.label, exercises: deepCopy(exercises) };
      }
      next[selectedPhase][resolvedKey].exercises.push({ name: 'New Exercise', sets: 3, reps: '10' });
      return next;
    });
    setExpandedIdx(newIdx);
  }

  function removeExercise(idx) {
    setRemoveExerciseIdx(idx);
  }

  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabInner} showsVerticalScrollIndicator={false}>
      {/* Phase Selector */}
      <View style={styles.selectorRow}>
        {[1, 2, 3, 4].map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.pill, selectedPhase === p && styles.pillActive]}
            onPress={() => { setSelectedPhase(p); setExpandedIdx(null); }}
          >
            <Text style={[styles.pillText, selectedPhase === p && styles.pillTextActive]}>Phase {p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Day Selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayTypeRow}>
        {dayList.map((d, i) => (
          <TouchableOpacity
            key={`${d.dayShort}-${d.type}-${i}`}
            style={[
              styles.dayPill,
              selectedDayIdx === i && styles.dayPillActive,
              d.isRest && selectedDayIdx !== i && styles.dayPillRest,
            ]}
            onPress={() => { setSelectedDayIdx(i); setExpandedIdx(null); }}
          >
            <Text style={styles.dayPillIcon}>{d.icon}</Text>
            <Text style={[styles.dayPillText, selectedDayIdx === i && styles.dayPillTextActive]}>
              {d.dayShort} · {d.label}
            </Text>
            {d.isRest && (
              <View style={styles.restBadge}>
                <Text style={styles.restBadgeText}>REST</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Workout Title */}
      <View style={styles.fieldGroup}>
        <Text style={styles.inputLabel}>SESSION TITLE</Text>
        <TextInput
          style={styles.textInput}
          value={workoutTitle}
          onChangeText={updateTitle}
          placeholder="e.g. Upper Body Strength"
          placeholderTextColor={THEME.textMuted}
        />
      </View>

      <Text style={styles.sectionLabel}>EXERCISES ({exercises.length})</Text>

      {exercises.length === 0 && (
        <View style={styles.emptyState}>
          <Ionicons name="barbell-outline" size={32} color={THEME.textMuted} />
          <Text style={styles.emptyText}>No exercises configured for this session yet.</Text>
          <Text style={styles.emptySubtext}>Tap "+ Add Exercise" below to create a custom movement.</Text>
        </View>
      )}

      {exercises.map((ex, idx) => {
        const isExpanded = expandedIdx === idx;
        const isTimed = ex.duration !== undefined;
        return (
          <View key={idx} style={styles.exCard}>
            <TouchableOpacity
              style={styles.exCardHeader}
              onPress={() => setExpandedIdx(isExpanded ? null : idx)}
              activeOpacity={0.7}
            >
              <View style={styles.exCardInfo}>
                <Text style={styles.exNumber}>{idx + 1}</Text>
                <View style={styles.exCardText}>
                  <Text style={styles.exName} numberOfLines={1}>{ex.name}</Text>
                  <Text style={styles.exSummary}>
                    {isTimed ? ex.duration : `${ex.sets} × ${ex.reps}`}
                  </Text>
                </View>
              </View>
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={THEME.textSecondary}
              />
            </TouchableOpacity>

            {isExpanded && (
              <View style={styles.exCardBody}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.inputLabel}>EXERCISE NAME</Text>
                  <TextInput
                    style={styles.textInput}
                    value={ex.name}
                    onChangeText={val => updateExercise(idx, 'name', val)}
                  />
                </View>

                {/* Type Toggle: Sets/Reps vs Timed */}
                <View style={styles.typeToggleRow}>
                  <Text style={styles.inputLabel}>TRACKING MODE</Text>
                  <View style={styles.typeToggle}>
                    <TouchableOpacity
                      style={[styles.typeBtn, !isTimed && styles.typeBtnActive]}
                      onPress={() => isTimed && toggleExerciseType(idx)}
                    >
                      <Text style={[styles.typeBtnText, !isTimed && styles.typeBtnTextActive]}>Sets × Reps</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.typeBtn, isTimed && styles.typeBtnActive]}
                      onPress={() => !isTimed && toggleExerciseType(idx)}
                    >
                      <Text style={[styles.typeBtnText, isTimed && styles.typeBtnTextActive]}>Timed</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {!isTimed ? (
                  <View style={styles.twoCol}>
                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.inputLabel}>SETS</Text>
                      <TextInput
                        style={styles.textInput}
                        value={String(ex.sets ?? 3)}
                        onChangeText={val => updateExercise(idx, 'sets', parseInt(val) || 0)}
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={[styles.fieldGroup, { flex: 1 }]}>
                      <Text style={styles.inputLabel}>REPS</Text>
                      <TextInput
                        style={styles.textInput}
                        value={String(ex.reps ?? '10')}
                        onChangeText={val => updateExercise(idx, 'reps', val)}
                      />
                    </View>
                  </View>
                ) : (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.inputLabel}>DURATION</Text>
                    <TextInput
                      style={styles.textInput}
                      value={ex.duration}
                      onChangeText={val => updateExercise(idx, 'duration', val)}
                      placeholder="e.g. 45 sec, 3 min"
                      placeholderTextColor={THEME.textMuted}
                    />
                  </View>
                )}

                <TouchableOpacity style={styles.removeBtn} onPress={() => removeExercise(idx)}>
                  <Ionicons name="trash-outline" size={14} color={THEME.accent} />
                  <Text style={styles.removeBtnText}>Remove Exercise</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        );
      })}

      <TouchableOpacity style={styles.addBtn} onPress={addExercise}>
        <Ionicons name="add" size={18} color={THEME.neon} />
        <Text style={styles.addBtnText}>Add Exercise</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />

      {/* Themed Remove Exercise Confirmation */}
      <ConfirmModal
        visible={removeExerciseIdx !== null}
        onClose={() => setRemoveExerciseIdx(null)}
        onConfirm={() => {
          if (removeExerciseIdx !== null) {
            setWorkoutPlans(prev => {
              const next = deepCopy(prev);
              if (!next[selectedPhase]) next[selectedPhase] = {};
              if (!next[selectedPhase][resolvedKey]) {
                next[selectedPhase][resolvedKey] = { title: workoutTitle, exercises: deepCopy(exercises) };
              }
              if (next[selectedPhase][resolvedKey].exercises) {
                next[selectedPhase][resolvedKey].exercises.splice(removeExerciseIdx, 1);
              }
              return next;
            });
            setExpandedIdx(null);
            setRemoveExerciseIdx(null);
          }
        }}
        title="Remove Exercise?"
        subtitle={`Remove "${exercises[removeExerciseIdx]?.name || 'this exercise'}" from this workout plan?`}
        icon="trash-outline"
        iconColor={THEME.accent}
        confirmText="Remove"
        confirmIcon="trash"
        confirmColor={THEME.accent}
        cancelText="Cancel"
        isDestructive
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabContent: { flex: 1 },
  tabInner: { padding: SPACING.md },
  selectorRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  pill: {
    flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: THEME.card,
    borderWidth: 1, borderColor: THEME.border, alignItems: 'center',
  },
  pillActive: { backgroundColor: THEME.neon + '22', borderColor: THEME.neon },
  pillText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  pillTextActive: { color: THEME.neon },
  dayTypeRow: { marginBottom: 16 },
  dayPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8,
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border, marginRight: 8,
  },
  dayPillActive: { backgroundColor: THEME.panel, borderColor: THEME.neon },
  dayPillRest: { opacity: 0.8 },
  dayPillIcon: { fontSize: 14 },
  dayPillText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  dayPillTextActive: { color: THEME.neon },
  restBadge: {
    backgroundColor: THEME.orange + '22',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    marginLeft: 4,
  },
  restBadgeText: {
    color: THEME.orange,
    fontSize: 9,
    fontWeight: '700',
  },
  fieldGroup: { marginBottom: 12 },
  inputLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, marginBottom: 5, fontWeight: 'bold' },
  textInput: {
    backgroundColor: THEME.card, color: THEME.text, borderRadius: 8,
    padding: 10, fontSize: FONTS.sm, borderWidth: 1, borderColor: THEME.border,
  },
  sectionLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: 'bold', letterSpacing: 0.5, marginBottom: 10, marginTop: 8 },
  twoCol: { flexDirection: 'row', gap: 10 },
  typeToggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  typeToggle: {
    flexDirection: 'row', backgroundColor: THEME.panel, borderRadius: 8,
    borderWidth: 1, borderColor: THEME.border, overflow: 'hidden',
  },
  typeBtn: { paddingVertical: 7, paddingHorizontal: 12 },
  typeBtnActive: { backgroundColor: THEME.neon + '22' },
  typeBtnText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  typeBtnTextActive: { color: THEME.neon },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    backgroundColor: THEME.card + '88',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    marginBottom: 16,
    borderStyle: 'dashed',
  },
  emptyText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '600',
    marginTop: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 4,
    textAlign: 'center',
  },
  exCard: {
    backgroundColor: THEME.card, borderRadius: 10, marginBottom: 8,
    borderWidth: 1, borderColor: THEME.border, overflow: 'hidden',
  },
  exCardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12,
  },
  exCardInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, marginRight: 8 },
  exNumber: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: THEME.panel,
    color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: 'bold',
    textAlign: 'center', lineHeight: 24,
  },
  exCardText: { flex: 1 },
  exName: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '500' },
  exSummary: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  exCardBody: { padding: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: THEME.border },
  removeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginTop: 4,
    backgroundColor: THEME.accent + '14', borderWidth: 1, borderColor: THEME.accent + '44',
    alignSelf: 'flex-end',
  },
  removeBtnText: { color: THEME.accent, fontSize: FONTS.xs, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: THEME.card, borderRadius: 10, padding: 14,
    borderWidth: 1, borderColor: THEME.neon + '44', borderStyle: 'dashed',
    justifyContent: 'center', marginTop: 4,
  },
  addBtnText: { color: THEME.neon, fontSize: FONTS.sm, fontWeight: '600' },
});
