import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, Modal, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';

function parseExerciseName(name) {
  if (name.includes(' - ')) {
    const idx = name.indexOf(' - ');
    return { title: name.slice(0, idx), detail: name.slice(idx + 3) };
  }
  if (name.includes(' + ')) {
    const idx = name.indexOf(' + ');
    return { title: name.slice(0, idx), detail: name.slice(idx + 3) };
  }
  return { title: name, detail: null };
}

function ExerciseItem({ exercise, index, total, onTimer }) {
  const { workoutCompletions, toggleExerciseCompletion, updateExerciseSets, updateExerciseNote } = useApp();
  const completion = workoutCompletions[index] || {};
  const isCompleted = completion.completed === 1;
  const setsCompleted = completion.sets_completed || 0;
  const logNote = completion.log_note || '';

  const [showLog, setShowLog] = useState(false);
  const [noteText, setNoteText] = useState(logNote);

  const checkScale = useRef(new Animated.Value(isCompleted ? 1 : 0)).current;
  const cardScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(checkScale, {
      toValue: isCompleted ? 1 : 0,
      friction: 5,
      tension: 100,
      useNativeDriver: true,
    }).start();

    if (isCompleted) {
      Animated.sequence([
        Animated.timing(cardScale, { toValue: 1.02, duration: 100, useNativeDriver: true }),
        Animated.spring(cardScale, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }),
      ]).start();
    }
  }, [isCompleted]);

  const hasSets = exercise.sets != null;
  const setsPct = hasSets && exercise.sets > 0 ? (setsCompleted / exercise.sets) * 100 : 0;
  const setsWidth = useRef(new Animated.Value(setsPct)).current;

  useEffect(() => {
    Animated.timing(setsWidth, {
      toValue: setsPct,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [setsPct]);

  const hasDuration = exercise.duration != null;
  const isWarmCool = exercise.name.toLowerCase().startsWith('warm') ||
    exercise.name.toLowerCase().startsWith('cool');
  const hasNote = logNote.trim().length > 0;
  const { title: exTitle, detail: exDetail } = parseExerciseName(exercise.name);

  async function handleToggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleExerciseCompletion(index);
  }

  async function handleSets(delta) {
    Haptics.selectionAsync();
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
      <Animated.View
        style={[
          styles.container,
          isCompleted && styles.containerDone,
          isWarmCool && styles.containerWarmCool,
          { transform: [{ scale: cardScale }] },
        ]}
      >
        <TouchableOpacity style={styles.mainTouchable} onPress={handleToggle} activeOpacity={0.7}>
        {/* Checkbox with spring bounce */}
        <View style={[styles.checkbox, isCompleted && styles.checkboxDone]}>
          <Animated.View style={{ transform: [{ scale: checkScale }] }}>
            <Ionicons name="checkmark" size={16} color={THEME.background} />
          </Animated.View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={[styles.name, isCompleted && styles.nameDone]} numberOfLines={2}>
            {exTitle}
          </Text>
          {exDetail && (
            <Text style={[styles.nameDetail, isCompleted && styles.nameDetailDone]} numberOfLines={2}>
              {exDetail}
            </Text>
          )}

          {/* Tags row */}
          <View style={styles.tags}>
            {hasDuration && (
              <View style={styles.tag}>
                <Ionicons name="time-outline" size={13} color={THEME.cyan} />
                <Text style={[styles.tagText, { color: THEME.cyan }]}>{exercise.duration}</Text>
              </View>
            )}
            {hasSets && (
              <View style={styles.tag}>
                <Ionicons name="repeat-outline" size={13} color={THEME.orange} />
                <Text style={[styles.tagText, { color: THEME.orange }]}>
                  {exercise.sets}×{exercise.reps}
                </Text>
              </View>
            )}
            {hasNote && (
              <View style={styles.tag}>
                <Ionicons name="document-text" size={13} color={THEME.orange} />
                <Text style={[styles.tagText, { color: THEME.orange }]} numberOfLines={1}>
                  {logNote}
                </Text>
              </View>
            )}
          </View>

          {/* Sets counter */}
          {hasSets && !isCompleted && (
            <View style={styles.setsRow}>
              <Text style={styles.setsLabel}>Sets: </Text>
              <TouchableOpacity style={styles.setsBtn} onPress={() => handleSets(-1)}>
                <Ionicons name="remove" size={16} color={THEME.text} />
              </TouchableOpacity>
              <Text style={styles.setsCount}>{setsCompleted}/{exercise.sets}</Text>
              <TouchableOpacity style={styles.setsBtn} onPress={() => handleSets(1)}>
                <Ionicons name="add" size={16} color={THEME.text} />
              </TouchableOpacity>
              <View style={styles.setsProgressBar}>
                <Animated.View
                  style={[
                    styles.setsProgressFill,
                    {
                      width: setsWidth.interpolate({
                        inputRange: [0, 100],
                        outputRange: ['0%', '100%'],
                      }),
                    },
                  ]}
                />
              </View>
              {onTimer && (
                <TouchableOpacity
                  style={styles.restTimerBtn}
                  onPress={() => {
                    Haptics.selectionAsync();
                    onTimer('60 sec');
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="timer-outline" size={12} color={THEME.orange} />
                  <Text style={styles.restTimerText}>60s</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        </TouchableOpacity>
        {/* Action buttons — outside main touchable so they don't trigger toggle */}
        <View style={styles.actions}>
          {hasDuration && onTimer && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onTimer(exercise.duration)}
            >
              <Ionicons name="timer-outline" size={20} color={THEME.cyan} />
            </TouchableOpacity>
          )}
          {!isWarmCool && (
            <TouchableOpacity
              style={[styles.actionBtn, hasNote && styles.actionBtnActive]}
              onPress={() => { setNoteText(logNote); setShowLog(true); }}
            >
              <Ionicons
                name={hasNote ? 'pencil' : 'pencil-outline'}
                size={20}
                color={hasNote ? THEME.orange : THEME.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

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
              placeholder="Reps done, weight used, how it felt..."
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
    width: 26, height: 26, borderRadius: 13, borderWidth: 2,
    borderColor: THEME.border, alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 1,
  },
  checkboxDone: { backgroundColor: THEME.neon, borderColor: THEME.neon },
  mainTouchable: { flexDirection: 'row', flex: 1, alignItems: 'flex-start' },
  content: { flex: 1 },
  name: { color: THEME.text, fontSize: FONTS.md, fontWeight: '600', lineHeight: 21 },
  nameDone: { color: THEME.textSecondary, textDecorationLine: 'line-through' },
  nameDetail: { color: THEME.textSecondary, fontSize: FONTS.sm, lineHeight: 18, marginTop: 2 },
  nameDetailDone: { color: THEME.textMuted, textDecorationLine: 'line-through' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tagText: { fontSize: FONTS.sm },
  setsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 },
  setsLabel: { color: THEME.textSecondary, fontSize: FONTS.sm },
  setsBtn: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: THEME.panel, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: THEME.border,
  },
  setsCount: { color: THEME.text, fontSize: FONTS.md, fontWeight: '600', minWidth: 36, textAlign: 'center' },
  setsProgressBar: { flex: 1, height: 4, backgroundColor: THEME.border, borderRadius: 2 },
  setsProgressFill: { height: '100%', backgroundColor: THEME.neon, borderRadius: 2 },
  restTimerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: THEME.orange + '18',
    borderWidth: 1,
    borderColor: THEME.orange + '44',
  },
  restTimerText: {
    color: THEME.orange,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
  actions: { flexDirection: 'column', alignItems: 'center', gap: 6, marginLeft: 6 },
  actionBtn: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: THEME.panel, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: THEME.border,
  },
  actionBtnActive: { borderColor: THEME.orange + '88', backgroundColor: THEME.orange + '18' },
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

export default React.memo(ExerciseItem);
