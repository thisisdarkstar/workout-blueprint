import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, Modal, Animated,
  LayoutAnimation, Platform, UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { getExerciseAlternatives, EXERCISE_CATALOG } from '../data/exerciseCatalog';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function parseExerciseName(name) {
  if (typeof name !== 'string') return { title: 'Exercise', detail: null };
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
  const {
    workoutCompletions, toggleExerciseCompletion, updateExerciseSets, updateExerciseNote,
    daySetLogs, logSet, fetchPrevSets, swapExerciseInPlan,
  } = useApp();

  const completion = workoutCompletions[index] || {};
  const isCompleted = completion.completed === 1;
  const setsCompleted = completion.sets_completed || 0;
  const logNote = completion.log_note || '';

  const [showLog, setShowLog] = useState(false);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [showSetTable, setShowSetTable] = useState(false);
  const [noteText, setNoteText] = useState(logNote);
  const [prevSessionSets, setPrevSessionSets] = useState([]);

  // Local state for set weights and reps
  const targetSetsCount = exercise.sets || 0;
  const loggedSets = daySetLogs[index] || [];

  const [setInputs, setSetInputs] = useState(() => {
    const initial = [];
    for (let i = 0; i < targetSetsCount; i++) {
      initial.push({ weight: '', reps: '' });
    }
    return initial;
  });

  // Sync logged sets from db/context
  useEffect(() => {
    if (targetSetsCount > 0) {
      setSetInputs(prev => {
        const next = [...prev];
        while (next.length < targetSetsCount) next.push({ weight: '', reps: '' });
        loggedSets.forEach(s => {
          if (s.set_index < next.length) {
            next[s.set_index] = {
              weight: s.weight ? String(s.weight) : next[s.set_index].weight,
              reps: s.reps ? String(s.reps) : next[s.set_index].reps,
            };
          }
        });
        return next;
      });
    }
  }, [loggedSets, targetSetsCount]);

  // Fetch previous session sets when expanding table
  useEffect(() => {
    let isMounted = true;
    if (showSetTable && fetchPrevSets) {
      fetchPrevSets(index).then(prev => {
        if (isMounted) setPrevSessionSets(prev || []);
      });
    }
    return () => { isMounted = false; };
  }, [showSetTable, index, fetchPrevSets]);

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

  const hasSets = targetSetsCount > 0;
  const completedSetsCount = loggedSets.filter(s => s.completed === 1).length;
  const effectiveSetsDone = Math.max(setsCompleted, completedSetsCount);
  const setsPct = hasSets ? Math.min(100, (effectiveSetsDone / targetSetsCount) * 100) : 0;

  const hasDuration = exercise.duration != null;
  const isWarmCool = typeof exercise.name === 'string' &&
    (exercise.name.toLowerCase().startsWith('warm') || exercise.name.toLowerCase().startsWith('cool'));
  const hasNote = logNote.trim().length > 0;
  const { title: exTitle, detail: exDetail } = parseExerciseName(exercise.name);

  // Exercise alternatives
  const alternatives = useMemo(() => {
    const directAlts = getExerciseAlternatives(exercise.id || exercise.name);
    if (directAlts.length > 0) return directAlts;
    // Fallback: search catalog for exercises in same muscle group
    if (exercise.muscleGroup) {
      return EXERCISE_CATALOG.filter(e => e.muscleGroup === exercise.muscleGroup && e.name !== exercise.name).slice(0, 4);
    }
    return [];
  }, [exercise]);

  async function handleToggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await toggleExerciseCompletion(index);
  }

  async function handleSetsDelta(delta) {
    Haptics.selectionAsync();
    const newVal = Math.max(0, Math.min(targetSetsCount, effectiveSetsDone + delta));
    await updateExerciseSets(index, newVal);
    if (newVal >= targetSetsCount && targetSetsCount > 0 && !isCompleted) {
      await toggleExerciseCompletion(index);
    }
  }

  async function handleToggleSetRow(setIdx) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const existing = loggedSets.find(s => s.set_index === setIdx);
    const isDone = existing?.completed === 1;
    const input = setInputs[setIdx] || {};

    const fallbackReps = parseInt(exercise.reps) || 10;
    const repsToLog = parseInt(input.reps) || (existing?.reps || fallbackReps);
    const weightToLog = parseFloat(input.weight) || (existing?.weight || 0);

    const newCompleted = isDone ? 0 : 1;
    await logSet(index, setIdx, weightToLog, repsToLog, newCompleted);

    // Auto-advance aggregate sets completed
    const updatedCount = newCompleted
      ? Math.min(targetSetsCount, effectiveSetsDone + 1)
      : Math.max(0, effectiveSetsDone - 1);
    await updateExerciseSets(index, updatedCount);

    if (newCompleted && !isDone) {
      // Auto prompt rest timer
      if (onTimer) {
        onTimer('60 sec');
      }
      // If all sets done, complete whole exercise
      if (updatedCount >= targetSetsCount && !isCompleted) {
        await toggleExerciseCompletion(index);
      }
    }
  }

  function handleSetInputChange(setIdx, field, val) {
    setSetInputs(prev => {
      const next = [...prev];
      if (!next[setIdx]) next[setIdx] = { weight: '', reps: '' };
      next[setIdx] = { ...next[setIdx], [field]: val };
      return next;
    });
  }

  function toggleSetTable() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setShowSetTable(!showSetTable);
  }

  async function saveNote() {
    await updateExerciseNote(index, noteText);
    setShowLog(false);
  }

  async function handleSwap(chosenEx) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await swapExerciseInPlan(index, chosenEx);
    setShowSwapModal(false);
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
        <TouchableOpacity style={styles.mainTouchable} onPress={handleToggle} activeOpacity={0.75}>
          {/* Checkbox */}
          <View style={[styles.checkbox, isCompleted && styles.checkboxDone]}>
            <Animated.View style={{ transform: [{ scale: checkScale }] }}>
              <Ionicons name="checkmark" size={16} color={THEME.background} />
            </Animated.View>
          </View>

          {/* Exercise Info */}
          <View style={styles.content}>
            <Text style={[styles.name, isCompleted && styles.nameDone]} numberOfLines={2}>
              {exTitle}
            </Text>
            {exDetail && (
              <Text style={[styles.nameDetail, isCompleted && styles.nameDetailDone]} numberOfLines={3}>
                {exDetail}
              </Text>
            )}

            {/* Tags row */}
            <View style={styles.tags}>
              {hasDuration && (
                <View style={styles.tag}>
                  <Ionicons name="time-outline" size={12} color={THEME.cyan} />
                  <Text style={[styles.tagText, { color: THEME.cyan }]}>{exercise.duration}</Text>
                </View>
              )}
              {hasSets && (
                <View style={styles.tag}>
                  <Ionicons name="repeat-outline" size={12} color={THEME.orange} />
                  <Text style={[styles.tagText, { color: THEME.orange }]}>
                    {targetSetsCount} × {exercise.reps}
                  </Text>
                </View>
              )}
              {hasNote && (
                <View style={styles.tag}>
                  <Ionicons name="document-text" size={12} color={THEME.orange} />
                  <Text style={[styles.tagText, { color: THEME.orange }]} numberOfLines={1}>
                    {logNote}
                  </Text>
                </View>
              )}
            </View>

            {/* Set Counter Bar & Logger Trigger */}
            {hasSets && !isCompleted && (
              <View style={styles.setsRow}>
                <TouchableOpacity style={styles.setsBtn} onPress={() => handleSetsDelta(-1)}>
                  <Ionicons name="remove" size={14} color={THEME.text} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.setsCountBox} onPress={toggleSetTable}>
                  <Text style={styles.setsCountText}>
                    {effectiveSetsDone}/{targetSetsCount} Sets
                  </Text>
                  <Ionicons name={showSetTable ? 'chevron-up' : 'chevron-down'} size={12} color={THEME.textSecondary} />
                </TouchableOpacity>

                <TouchableOpacity style={styles.setsBtn} onPress={() => handleSetsDelta(1)}>
                  <Ionicons name="add" size={14} color={THEME.text} />
                </TouchableOpacity>

                <View style={styles.setsProgressBar}>
                  <View style={[styles.setsProgressFill, { width: `${setsPct}%` }]} />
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
                    <Ionicons name="timer-outline" size={11} color={THEME.orange} />
                    <Text style={styles.restTimerText}>60s</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Action icons column */}
        <View style={styles.actions}>
          {hasDuration && onTimer && (
            <TouchableOpacity style={styles.actionBtn} onPress={() => onTimer(exercise.duration)}>
              <Ionicons name="timer-outline" size={18} color={THEME.cyan} />
            </TouchableOpacity>
          )}
          {hasSets && !isWarmCool && (
            <TouchableOpacity
              style={[styles.actionBtn, showSetTable && styles.actionBtnActive]}
              onPress={toggleSetTable}
            >
              <Ionicons name="barbell-outline" size={18} color={showSetTable ? THEME.neon : THEME.textSecondary} />
            </TouchableOpacity>
          )}
          {alternatives.length > 0 && !isWarmCool && (
            <TouchableOpacity style={styles.actionBtn} onPress={() => setShowSwapModal(true)}>
              <Ionicons name="swap-horizontal" size={18} color={THEME.cyan} />
            </TouchableOpacity>
          )}
          {!isWarmCool && (
            <TouchableOpacity
              style={[styles.actionBtn, hasNote && styles.actionBtnActive]}
              onPress={() => { setNoteText(logNote); setShowLog(true); }}
            >
              <Ionicons
                name={hasNote ? 'pencil' : 'pencil-outline'}
                size={18}
                color={hasNote ? THEME.orange : THEME.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>

      {/* Expandable Per-Set Logging Table */}
      {showSetTable && hasSets && (
        <View style={styles.setTableCard}>
          <View style={styles.setTableHeader}>
            <Text style={styles.setColSet}>SET</Text>
            <Text style={styles.setColPrev}>PREV</Text>
            <Text style={styles.setColInput}>KG</Text>
            <Text style={styles.setColInput}>REPS</Text>
            <Text style={styles.setColCheck}>DONE</Text>
          </View>

          {Array.from({ length: targetSetsCount }).map((_, setIdx) => {
            const setLog = loggedSets.find(s => s.set_index === setIdx);
            const isSetDone = setLog?.completed === 1;
            const prevSet = prevSessionSets[setIdx];
            const currentInput = setInputs[setIdx] || { weight: '', reps: '' };

            return (
              <View key={setIdx} style={[styles.setTableRow, isSetDone && styles.setTableRowDone]}>
                <View style={styles.setColSet}>
                  <Text style={[styles.setNumText, isSetDone && { color: THEME.neon }]}>{setIdx + 1}</Text>
                </View>

                <View style={styles.setColPrev}>
                  <Text style={styles.setPrevText}>
                    {prevSet ? `${prevSet.weight}kg × ${prevSet.reps}` : '—'}
                  </Text>
                </View>

                <View style={styles.setColInput}>
                  <TextInput
                    style={[styles.setNumberInput, isSetDone && styles.setNumberInputDone]}
                    value={currentInput.weight}
                    onChangeText={v => handleSetInputChange(setIdx, 'weight', v)}
                    placeholder={prevSet?.weight ? String(prevSet.weight) : '0'}
                    placeholderTextColor={THEME.textMuted}
                    keyboardType="numeric"
                    maxLength={5}
                  />
                </View>

                <View style={styles.setColInput}>
                  <TextInput
                    style={[styles.setNumberInput, isSetDone && styles.setNumberInputDone]}
                    value={currentInput.reps}
                    onChangeText={v => handleSetInputChange(setIdx, 'reps', v)}
                    placeholder={prevSet?.reps ? String(prevSet.reps) : String(parseInt(exercise.reps) || 10)}
                    placeholderTextColor={THEME.textMuted}
                    keyboardType="numeric"
                    maxLength={3}
                  />
                </View>

                <View style={styles.setColCheck}>
                  <TouchableOpacity
                    style={[styles.setCheckBtn, isSetDone && styles.setCheckBtnDone]}
                    onPress={() => handleToggleSetRow(setIdx)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="checkmark"
                      size={14}
                      color={isSetDone ? THEME.background : THEME.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Exercise Swap / Alternative Modal */}
      <Modal visible={showSwapModal} transparent animationType="fade" onRequestClose={() => setShowSwapModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalSheetHeader}>
              <View>
                <Text style={styles.modalTitle}>Swap Exercise</Text>
                <Text style={styles.modalExName}>Targeting same muscle groups</Text>
              </View>
              <TouchableOpacity style={styles.closeBtn} onPress={() => setShowSwapModal(false)}>
                <Ionicons name="close" size={20} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.altList}>
              {alternatives.map(alt => (
                <TouchableOpacity
                  key={alt.id || alt.name}
                  style={styles.altCard}
                  onPress={() => handleSwap(alt)}
                  activeOpacity={0.7}
                >
                  <View style={styles.altInfo}>
                    <Text style={styles.altName}>{alt.name}</Text>
                    {alt.instructions ? (
                      <Text style={styles.altInstructions} numberOfLines={2}>
                        {alt.instructions}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.altSwapBtn}>
                    <Text style={styles.altSwapBtnText}>Substitute</Text>
                    <Ionicons name="arrow-forward" size={14} color={THEME.background} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>

      {/* Note Modal */}
      <Modal visible={showLog} transparent animationType="slide" onRequestClose={() => setShowLog(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Log Performance Notes</Text>
            <Text style={styles.modalExName} numberOfLines={2}>{exercise.name}</Text>
            <TextInput
              style={styles.noteInput}
              value={noteText}
              onChangeText={setNoteText}
              placeholder="Reps, weight used, RPE, or form adjustments..."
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
                <Text style={styles.saveBtnText}>Save Note</Text>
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
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: THEME.border,
    ...SHADOWS.sm,
  },
  containerDone: {
    backgroundColor: THEME.neon + '11',
    borderColor: THEME.neon + '44',
  },
  containerWarmCool: {
    backgroundColor: THEME.panel,
    borderColor: THEME.border,
    borderStyle: 'dashed',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  checkboxDone: {
    backgroundColor: THEME.neon,
    borderColor: THEME.neon,
  },
  mainTouchable: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'flex-start',
  },
  content: {
    flex: 1,
  },
  name: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    lineHeight: 21,
  },
  nameDone: {
    color: THEME.textSecondary,
    textDecorationLine: 'line-through',
  },
  nameDetail: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    lineHeight: 18,
    marginTop: 2,
  },
  nameDetailDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.panel,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  tagText: {
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  setsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  setsBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: THEME.panel,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  setsCountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: THEME.panel,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  setsCountText: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
  setsProgressBar: {
    flex: 1,
    height: 4,
    backgroundColor: THEME.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  setsProgressFill: {
    height: '100%',
    backgroundColor: THEME.neon,
    borderRadius: 2,
  },
  restTimerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: THEME.orange + '18',
    borderWidth: 1,
    borderColor: THEME.orange + '44',
  },
  restTimerText: {
    color: THEME.orange,
    fontSize: 10,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: 6,
    marginLeft: 6,
  },
  actionBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: THEME.panel,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  actionBtnActive: {
    borderColor: THEME.neon + '66',
    backgroundColor: THEME.neon + '18',
  },

  // Set-by-Set Logging Table Styles
  setTableCard: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: 10,
    marginBottom: 8,
    marginTop: -4,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  setTableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
    marginBottom: 6,
  },
  setColSet: { width: 32, alignItems: 'center' },
  setColPrev: { flex: 1, paddingHorizontal: 4 },
  setColInput: { width: 62, paddingHorizontal: 4 },
  setColCheck: { width: 40, alignItems: 'center' },
  setNumText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '800' },
  setPrevText: { color: THEME.textMuted, fontSize: 11, fontVariant: ['tabular-nums'] },
  setTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  setTableRowDone: {
    backgroundColor: THEME.neon + '08',
    borderRadius: 6,
  },
  setNumberInput: {
    backgroundColor: THEME.card,
    color: THEME.text,
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 6,
    fontSize: FONTS.xs,
    fontWeight: '700',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  setNumberInputDone: {
    borderColor: THEME.neon + '44',
    color: THEME.neon,
  },
  setCheckBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: THEME.card,
    borderWidth: 1.5,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setCheckBtnDone: {
    backgroundColor: THEME.neon,
    borderColor: THEME.neon,
  },

  // Swap Modal
  altList: { gap: 8, marginTop: 8 },
  altCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.card,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  altInfo: { flex: 1, paddingRight: 8 },
  altName: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '700' },
  altInstructions: { color: THEME.textSecondary, fontSize: 11, marginTop: 2, lineHeight: 15 },
  altSwapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.cyan,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  altSwapBtnText: { color: THEME.background, fontSize: 11, fontWeight: '800' },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: '#000000bb', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: THEME.panel,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  modalSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  modalTitle: { color: THEME.neon, fontSize: FONTS.lg, fontWeight: 'bold', marginBottom: 2 },
  modalExName: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: SPACING.sm },
  closeBtn: { padding: 4 },
  noteInput: {
    backgroundColor: THEME.card,
    color: THEME.text,
    borderRadius: RADII.sm,
    padding: 12,
    fontSize: FONTS.md,
    borderWidth: 1,
    borderColor: THEME.border,
    height: 110,
    textAlignVertical: 'top',
  },
  modalButtons: { flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md },
  cancelBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
  },
  cancelBtnText: { color: THEME.textSecondary, fontWeight: '600' },
  saveBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    backgroundColor: THEME.neon,
    alignItems: 'center',
  },
  saveBtnText: { color: THEME.background, fontWeight: 'bold' },
});

export default React.memo(ExerciseItem);
