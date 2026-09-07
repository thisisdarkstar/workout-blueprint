import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput,
} from 'react-native';
import ConfirmModal from '../ConfirmModal';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING } from '../../constants/theme';
import { DAY_TYPES } from '../../data/workoutData';

function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export default function ExercisesTab({ workoutPlans, setWorkoutPlans }) {
  const [selectedPhase, setSelectedPhase] = useState(1);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [expandedIdx, setExpandedIdx] = useState(null);
  const [removeExerciseIdx, setRemoveExerciseIdx] = useState(null);

  const dayType = DAY_TYPES[selectedDayIdx].type;
  const exercises = workoutPlans[selectedPhase]?.[dayType]?.exercises || [];
  const workoutTitle = workoutPlans[selectedPhase]?.[dayType]?.title || '';

  function updateTitle(val) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      if (!next[selectedPhase]) next[selectedPhase] = {};
      if (!next[selectedPhase][dayType]) next[selectedPhase][dayType] = { title: '', exercises: [] };
      next[selectedPhase][dayType].title = val;
      return next;
    });
  }

  function updateExercise(idx, field, val) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      next[selectedPhase][dayType].exercises[idx][field] = val;
      return next;
    });
  }

  function toggleExerciseType(idx) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      const ex = next[selectedPhase][dayType].exercises[idx];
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
      if (!next[selectedPhase][dayType]) next[selectedPhase][dayType] = { title: '', exercises: [] };
      next[selectedPhase][dayType].exercises.push({ name: 'New Exercise', sets: 3, reps: '10' });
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
        {DAY_TYPES.map((dt, i) => (
          <TouchableOpacity
            key={dt.type}
            style={[styles.dayPill, selectedDayIdx === i && styles.dayPillActive]}
            onPress={() => { setSelectedDayIdx(i); setExpandedIdx(null); }}
          >
            <Text style={styles.dayPillIcon}>{dt.icon}</Text>
            <Text style={[styles.dayPillText, selectedDayIdx === i && styles.dayPillTextActive]}>{dt.label}</Text>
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
              next[selectedPhase][dayType].exercises.splice(removeExerciseIdx, 1);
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
  dayPillIcon: { fontSize: 14 },
  dayPillText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  dayPillTextActive: { color: THEME.neon },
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
