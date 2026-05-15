import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Modal, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';

export default function ExerciseItem({ exercise, index, total }) {
  const { workoutCompletions, toggleExerciseCompletion, updateExerciseSets, updateExerciseNote } = useApp();
  const completion = workoutCompletions[index] || {};
  const isCompleted = completion.completed === 1;
  const setsCompleted = completion.sets_completed || 0;
  const logNote = completion.log_note || '';

  const [showLog, setShowLog] = useState(false);
  const [noteText, setNoteText] = useState(logNote);

  const hasSets = exercise.sets != null;
  const hasDuration = exercise.duration != null;
  const isWarmCool = exercise.name.toLowerCase().startsWith('warm') ||
    exercise.name.toLowerCase().startsWith('cool');

  async function handleToggle() {
    await toggleExerciseCompletion(index);
  }

  async function handleSets(delta) {
    const max = exercise.sets || 0;
    const newVal = Math.max(0, Math.min(max, setsCompleted + delta));
    await updateExerciseSets(index, newVal);
    if (newVal >= max && max > 0 && !isCompleted) {
      await toggleExerciseCompletion(index);
    }
  }

  async function saveNote() {
    await updateExerciseNote(index, noteText);
    setShowLog(false);
  }

  return (
    <>
      <TouchableOpacity
        style={[
          styles.container,
          isCompleted && styles.containerDone,
          isWarmCool && styles.containerWarmCool,
        ]}
        onPress={handleToggle}
        activeOpacity={0.7}
      >
        {/* Checkbox */}
        <View style={[styles.checkbox, isCompleted && styles.checkboxDone]}>
          {isCompleted && <Ionicons name="checkmark" size={14} color={THEME.background} />}
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={[styles.name, isCompleted && styles.nameDone]} numberOfLines={3}>
            {exercise.name}
          </Text>

          {/* Tags row */}
          <View style={styles.tags}>
            {hasDuration && (
              <View style={styles.tag}>
                <Ionicons name="time-outline" size={11} color={THEME.cyan} />
                <Text style={[styles.tagText, { color: THEME.cyan }]}>{exercise.duration}</Text>
              </View>
            )}
            {hasSets && (
              <View style={styles.tag}>
                <Ionicons name="repeat-outline" size={11} color={THEME.orange} />
                <Text style={[styles.tagText, { color: THEME.orange }]}>
                  {exercise.sets}x{exercise.reps}
                </Text>
              </View>
            )}
            {logNote ? (
              <View style={styles.tag}>
                <Ionicons name="document-text-outline" size={11} color={THEME.textSecondary} />
                <Text style={[styles.tagText, { color: THEME.textSecondary }]} numberOfLines={1}>
                  {logNote}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Sets counter */}
          {hasSets && !isCompleted && (
            <View style={styles.setsRow}>
              <Text style={styles.setsLabel}>Sets: </Text>
              <TouchableOpacity style={styles.setsBtn} onPress={() => handleSets(-1)}>
                <Ionicons name="remove" size={14} color={THEME.text} />
              </TouchableOpacity>
              <Text style={styles.setsCount}>{setsCompleted}/{exercise.sets}</Text>
              <TouchableOpacity style={styles.setsBtn} onPress={() => handleSets(1)}>
                <Ionicons name="add" size={14} color={THEME.text} />
              </TouchableOpacity>
              <View style={styles.setsProgressBar}>
                <View
                  style={[
                    styles.setsProgressFill,
                    { width: `${exercise.sets > 0 ? (setsCompleted / exercise.sets) * 100 : 0}%` },
                  ]}
                />
              </View>
            </View>
          )}
        </View>

        {/* Log Button */}
        {!isWarmCool && (
          <TouchableOpacity
            style={styles.logBtn}
            onPress={(e) => { e.stopPropagation?.(); setNoteText(logNote); setShowLog(true); }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="pencil-outline" size={14} color={THEME.textSecondary} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>

      {/* Log Modal */}
      <Modal visible={showLog} transparent animationType="slide" onRequestClose={() => setShowLog(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Log Exercise</Text>
            <Text style={styles.modalExName} numberOfLines={2}>{exercise.name}</Text>
            <TextInput
              style={styles.noteInput}
              value={noteText}
              onChangeText={setNoteText}
              placeholder="Reps done, weight used, notes..."
              placeholderTextColor={THEME.textMuted}
              multiline
              numberOfLines={4}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowLog(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveNote}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    marginBottom: 8, borderWidth: 1, borderColor: THEME.border,
  },
  containerDone: { backgroundColor: THEME.neon + '11', borderColor: THEME.neon + '44' },
  containerWarmCool: { backgroundColor: THEME.panel, borderColor: THEME.border, borderStyle: 'dashed' },
  checkbox: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2,
    borderColor: THEME.border, alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 1,
  },
  checkboxDone: { backgroundColor: THEME.neon, borderColor: THEME.neon },
  content: { flex: 1 },
  name: { color: THEME.text, fontSize: FONTS.sm, lineHeight: 19 },
  nameDone: { color: THEME.textSecondary, textDecorationLine: 'line-through' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 5 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  tagText: { fontSize: FONTS.xs },
  setsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6 },
  setsLabel: { color: THEME.textSecondary, fontSize: FONTS.xs },
  setsBtn: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: THEME.panel, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: THEME.border,
  },
  setsCount: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600', minWidth: 32, textAlign: 'center' },
  setsProgressBar: { flex: 1, height: 3, backgroundColor: THEME.border, borderRadius: 2 },
  setsProgressFill: { height: '100%', backgroundColor: THEME.neon, borderRadius: 2 },
  logBtn: { padding: 4, marginLeft: 4 },
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: SPACING.md },
  modalTitle: { color: THEME.neon, fontSize: FONTS.lg, fontWeight: 'bold', marginBottom: 4 },
  modalExName: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: SPACING.md },
  noteInput: {
    backgroundColor: THEME.card, color: THEME.text, borderRadius: 8,
    padding: 12, fontSize: FONTS.md, borderWidth: 1, borderColor: THEME.border,
    height: 100, textAlignVertical: 'top',
  },
  modalButtons: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: THEME.border, alignItems: 'center' },
  cancelBtnText: { color: THEME.textSecondary, fontWeight: '600' },
  saveBtn: { flex: 1, padding: 14, borderRadius: 10, backgroundColor: THEME.neon, alignItems: 'center' },
  saveBtnText: { color: THEME.background, fontWeight: 'bold' },
});
