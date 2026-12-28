import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  LayoutAnimation, Platform, UIManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import { getExerciseAlternatives } from '../../data/exerciseCatalog';
import { computeOverloadTarget } from '../../utils/planGenerator';

import RoutineCard from './RoutineCard';
import SetLoggerTable from './SetLoggerTable';
import ExerciseSwapModal from './ExerciseSwapModal';
import ExerciseNoteModal from './ExerciseNoteModal';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  try {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  } catch (e) { }
}

const NO_SETS = [];

export function parseExerciseName(name) {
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

export function parseSubItem(itemStr) {
  const trimmed = itemStr.trim();
  const targetPattern = /(\d+\s*(?:reps|rep|sec|secs|second|seconds|min|mins|minute|minutes|s)\b.*$|each\s+side\s+\d+\s*(?:sec|secs|s|reps?)|each\s+direction\s+\d+\s*reps?|\d+\s*\/\s*side)/i;
  const match = trimmed.match(targetPattern);
  if (match) {
    const target = match[0].trim();
    const movement = trimmed.replace(match[0], '').trim().replace(/^[\s:\-—]+|[\s:\-—]+$/g, '');
    let duration = null;
    const durSecMatch = target.match(/(\d+)\s*(?:sec|secs|second|seconds|s)\b/i);
    const durMinMatch = target.match(/(\d+)\s*(?:min|mins|minute|minutes)\b/i);
    if (durSecMatch) {
      duration = `${durSecMatch[1]} sec`;
    } else if (durMinMatch) {
      duration = `${durMinMatch[1]} min`;
    }
    return {
      name: movement || trimmed,
      target,
      duration,
    };
  }
  if (/nasal\s*breathing/i.test(trimmed)) {
    return {
      name: trimmed.replace(/^[\s:\-—]+|[\s:\-—]+$/g, ''),
      target: '90 sec',
      duration: '90 sec',
    };
  }
  return {
    name: trimmed.replace(/^[\s:\-—]+|[\s:\-—]+$/g, ''),
    target: null,
    duration: null,
  };
}

export function parseRoutineInfo(name) {
  if (typeof name !== 'string') return null;
  const lower = name.toLowerCase();
  const isWarm = lower.includes('warm-up') || lower.includes('warm up') || lower.includes('warmup');
  const isCool = lower.includes('cool-down') || lower.includes('cool down') || lower.includes('cooldown') || lower.includes('stretching');

  if (!isWarm && !isCool && !name.includes(' + ')) {
    return null;
  }

  let mainTitle = '';
  let itemsString = name;

  const routineHeaderMatch = name.match(/^((?:[\w\-]+\s+)*(?:warm-?up|cool-?down|stretching))(?:\s*[:\-—]\s*)(.+)$/i);
  if (routineHeaderMatch) {
    mainTitle = routineHeaderMatch[1].trim();
    itemsString = routineHeaderMatch[2].trim();
  } else if (name.includes(' + ')) {
    const colonIdx = name.indexOf(':');
    if (colonIdx > 0 && colonIdx < 35) {
      mainTitle = name.slice(0, colonIdx).trim();
      itemsString = name.slice(colonIdx + 1).trim();
    } else {
      const dashIdx = name.indexOf(' - ');
      if (dashIdx > 0 && dashIdx < 35) {
        mainTitle = name.slice(0, dashIdx).trim();
        itemsString = name.slice(dashIdx + 3).trim();
      }
    }
  }

  if (!mainTitle) {
    if (isWarm) mainTitle = 'Warm-Up';
    else if (isCool) mainTitle = 'Cool-Down';
    else mainTitle = 'Routine';
  }

  let parts = [];
  if (itemsString.includes(' + ')) {
    parts = itemsString.split(' + ');
  } else if (itemsString.includes(',')) {
    parts = itemsString.split(',');
  } else {
    parts = [itemsString];
  }

  const subItems = parts
    .map(p => p.trim())
    .filter(p => p.length > 0)
    .map(parseSubItem);

  return {
    isWarmUp: isWarm,
    isCoolDown: isCool,
    title: mainTitle,
    subItems,
  };
}

function formatRestBadge(sec) {
  const s = parseInt(sec, 10) || 90;
  if (s >= 120 && s % 60 === 0) return `${s / 60}m`;
  if (s === 150) return '2m30';
  return `${s}s`;
}

export default function ExerciseItem({ exercise, index, total, onTimer, isRestDay = false }) {
  const {
    currentWeek,
    workoutCompletions,
    toggleExerciseCompletion,
    updateExerciseSets,
    updateExerciseNote,
    logSet,
    fetchPrevSets,
    swapExerciseInPlan,
    daySetLogs,
  } = useApp();

  const weekInPhase = ((currentWeek - 1) % 4) + 1;
  const completion = workoutCompletions[index];
  const isCompleted = completion?.completed === 1;
  const setsDone = completion?.sets_completed || 0;
  const logNote = completion?.log_note || '';

  const { title: exTitle } = parseExerciseName(exercise.name);
  const routineInfo = useMemo(() => parseRoutineInfo(exercise.name), [exercise.name]);
  const isRoutine = !!(routineInfo && routineInfo.subItems.length > 1);

  const [isCollapsed, setIsCollapsed] = useState(isCompleted || isRoutine);
  const [subItemChecks, setSubItemChecks] = useState(() => {
    if (!routineInfo) return {};
    const init = {};
    routineInfo.subItems.forEach((_, i) => {
      init[i] = isCompleted;
    });
    return init;
  });

  const checkScale = useRef(new Animated.Value(1)).current;

  const [showLog, setShowLog] = useState(false);
  const [noteText, setNoteText] = useState(logNote);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [showSetTable, setShowSetTable] = useState(false);
  const [prevSessionSets, setPrevSessionSets] = useState([]);
  const [setInputs, setSetInputs] = useState({});

  const hasSets = !!exercise.sets;
  const targetSetsCount = hasSets ? parseInt(exercise.sets, 10) || 1 : 0;
  const exerciseDuration = exercise.duration || (/nasal\s*breathing/i.test(exercise.name) ? '90 sec' : null);
  const hasDuration = !!exerciseDuration;
  const hasNote = !!logNote;
  const restSec = exercise.restSec || (exercise.tier === 'compound' ? 120 : 60);

  const alternatives = useMemo(() => getExerciseAlternatives(exercise.name), [exercise.name]);
  const loggedSets = daySetLogs[index] || NO_SETS;
  const setsCompletedCount = loggedSets.filter(s => s.completed === 1).length;
  const effectiveSetsDone = setsCompletedCount > 0 ? setsCompletedCount : setsDone;

  const isWarmCool = useMemo(() => {
    const lower = String(exercise.name || '').toLowerCase();
    return lower.includes('warm-up') || lower.includes('warm up') ||
      lower.includes('cool-down') || lower.includes('cool down') ||
      lower.includes('stretching');
  }, [exercise.name]);

  const overloadHint = useMemo(() => {
    if (!hasSets || isWarmCool) return null;
    return computeOverloadTarget(exercise, prevSessionSets, weekInPhase);
  }, [hasSets, isWarmCool, exercise, prevSessionSets, weekInPhase]);

  useEffect(() => {
    if (!isRoutine) return;
    if (isCompleted) {
      setSubItemChecks(prev => {
        const next = { ...prev };
        routineInfo.subItems.forEach((_, i) => { next[i] = true; });
        return next;
      });
    }
  }, [isCompleted, isRoutine, routineInfo]);

  function triggerLayoutAnim() {
    try {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch (e) { }
  }

  function toggleCollapse() {
    Haptics.selectionAsync();
    triggerLayoutAnim();
    setIsCollapsed(prev => !prev);
  }

  async function handleToggleSubItem(subIdx) {
    Haptics.selectionAsync();
    const nextChecks = { ...subItemChecks, [subIdx]: !subItemChecks[subIdx] };
    setSubItemChecks(nextChecks);

    const totalSub = routineInfo.subItems.length;
    const completedSub = Object.values(nextChecks).filter(Boolean).length;

    if (completedSub === totalSub && !isCompleted) {
      triggerLayoutAnim();
      setIsCollapsed(true);
      await toggleExerciseCompletion(index);
    } else if (completedSub < totalSub && isCompleted) {
      await toggleExerciseCompletion(index);
    }
  }

  useEffect(() => {
    if (hasSets && fetchPrevSets) {
      fetchPrevSets(index).then(sets => {
        if (sets && sets.length > 0) {
          setPrevSessionSets(sets);
          const repMatch = String(exercise.reps || '').match(/(\d+)/);
          const loReps = repMatch ? parseInt(repMatch[1], 10) : 8;
          const initialInputs = {};
          sets.forEach((s, sIdx) => {
            if (weekInPhase === 4) {
              const deloadW = s.weight > 0
                ? Math.max(2.5, Math.round((Number(s.weight) * 0.65) / 2.5) * 2.5)
                : 0;
              const deloadR = s.weight > 0
                ? loReps
                : (s.reps > 0 ? Math.max(3, Math.round(Number(s.reps) * 0.65)) : loReps);
              initialInputs[sIdx] = {
                weight: deloadW ? String(deloadW) : '',
                reps: String(deloadR),
              };
            } else {
              initialInputs[sIdx] = { weight: String(s.weight || ''), reps: String(s.reps || '') };
            }
          });
          setSetInputs(prev => ({ ...initialInputs, ...prev }));
        }
      }).catch(e => console.warn('fetchPrevSets error:', e));
    }
  }, [index, hasSets, fetchPrevSets, weekInPhase, exercise.reps]);

  function animateToggle() {
    Animated.sequence([
      Animated.timing(checkScale, { toValue: 1.25, duration: 110, useNativeDriver: true }),
      Animated.timing(checkScale, { toValue: 1, duration: 90, useNativeDriver: true }),
    ]).start();
  }

  async function handleToggle() {
    animateToggle();
    if (!isCompleted) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (isRoutine) {
        triggerLayoutAnim();
        setIsCollapsed(true);
      }
      if (hasSets && effectiveSetsDone < targetSetsCount) {
        await updateExerciseSets(index, targetSetsCount, true);
        return;
      }
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (isRoutine) {
        triggerLayoutAnim();
        setIsCollapsed(false);
        const resetChecks = {};
        routineInfo.subItems.forEach((_, i) => { resetChecks[i] = false; });
        setSubItemChecks(resetChecks);
      }
      if (hasSets && effectiveSetsDone === targetSetsCount) {
        await updateExerciseSets(index, 0, false);
        return;
      }
    }
    await toggleExerciseCompletion(index);
  }

  function toggleSetTable() {
    Haptics.selectionAsync();
    triggerLayoutAnim();
    setShowSetTable(prev => !prev);
  }

  function handleSetInputChange(setIdx, field, val) {
    setSetInputs(prev => ({
      ...prev,
      [setIdx]: {
        ...(prev[setIdx] || { weight: '', reps: '' }),
        [field]: val,
      },
    }));
  }

  async function handleToggleSet(setIdx) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const existing = loggedSets.find(s => s.set_index === setIdx);
    const isDone = loggedSets.length > 0
      ? existing?.completed === 1
      : (setIdx < effectiveSetsDone);
    const currentInput = setInputs[setIdx] || {};

    const prevSet = prevSessionSets[setIdx];
    const fallbackWeight = weekInPhase === 4 && overloadHint?.suggestedWeight != null
      ? overloadHint.suggestedWeight
      : (prevSet ? prevSet.weight : 0);
    const fallbackReps = weekInPhase === 4 && overloadHint?.suggestedReps != null
      ? overloadHint.suggestedReps
      : (prevSet ? prevSet.reps : parseInt(exercise.reps, 10) || 10);
    const weightVal = parseFloat(currentInput.weight) || fallbackWeight;
    const repsVal = parseInt(currentInput.reps, 10) || fallbackReps;

    const newlyCompleted = !isDone;
    const dbDoneCount = await logSet(index, setIdx, weightVal, repsVal, newlyCompleted);

    let totalDone;
    if (typeof dbDoneCount === 'number') {
      totalDone = dbDoneCount;
    } else if (loggedSets.length > 0) {
      const otherSetsCount = loggedSets.filter(s => s.set_index !== setIdx && s.completed === 1).length;
      totalDone = otherSetsCount + (newlyCompleted ? 1 : 0);
    } else {
      totalDone = newlyCompleted ? Math.min(targetSetsCount, effectiveSetsDone + 1) : Math.max(0, effectiveSetsDone - 1);
    }

    if (totalDone === targetSetsCount && !isCompleted && targetSetsCount > 0) {
      animateToggle();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await updateExerciseSets(index, totalDone, true);
    } else if (totalDone < targetSetsCount && isCompleted) {
      await updateExerciseSets(index, totalDone, false);
    } else {
      await updateExerciseSets(index, totalDone);
    }
  }

  async function handleSaveNote() {
    Haptics.selectionAsync();
    await updateExerciseNote(index, noteText.trim());
    setShowLog(false);
  }

  async function handleSwap(chosenEx) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await swapExerciseInPlan(index, chosenEx);
    setShowSwapModal(false);
  }

  const overloadColor =
    overloadHint?.tone === 'emerald' ? THEME.emerald
      : overloadHint?.tone === 'indigo' ? THEME.accent
        : overloadHint?.tone === 'cyan' ? THEME.cyan
          : THEME.textMuted;

  return (
    <>
      <View
        style={[
          styles.container,
          isCompleted && styles.containerDone,
          isWarmCool && styles.containerWarmCool,
          routineInfo?.isWarmUp && styles.containerWarmUp,
          routineInfo?.isCoolDown && styles.containerCoolDown,
        ]}
      >
        {isRoutine ? (
          <RoutineCard
            routineInfo={routineInfo}
            exercise={exercise}
            isCompleted={isCompleted}
            onToggle={handleToggle}
            onTimer={onTimer}
            onNote={() => { setNoteText(logNote); setShowLog(true); }}
            hasNote={hasNote}
            subItemChecks={subItemChecks}
            onToggleSubItem={handleToggleSubItem}
            isCollapsed={isCollapsed}
            onToggleCollapse={toggleCollapse}
            checkScale={checkScale}
          />
        ) : (
          <View style={styles.cardInner}>
            {/* Row 1: Checkbox + Clean Hierarchy + Ghost Actions */}
            <View style={styles.headerRow}>
              <TouchableOpacity style={styles.mainTouchable} onPress={handleToggle} activeOpacity={0.75}>
                <View style={[styles.checkbox, isCompleted && styles.checkboxDone]}>
                  <Animated.View style={{ transform: [{ scale: checkScale }] }}>
                    <Ionicons name="checkmark" size={14} color={isCompleted ? '#08090d' : 'transparent'} />
                  </Animated.View>
                </View>

                <View style={styles.titleArea}>
                  <View style={styles.topTagsRow}>
                    {exercise.muscleGroup && (
                      <Text style={styles.muscleLabel}>{exercise.muscleGroup}</Text>
                    )}
                    {overloadHint?.badge && !isCompleted && (
                      <Text style={[styles.rirBadge, { color: overloadColor }]}>
                        · {overloadHint.badge}
                      </Text>
                    )}
                  </View>

                  <Text style={[styles.name, isCompleted && styles.nameDone]} numberOfLines={2}>
                    {exTitle}
                  </Text>

                  <View style={styles.metaRow}>
                    {hasSets && (
                      <Text style={[styles.metaText, isCompleted && styles.metaTextDone]}>
                        {targetSetsCount} × {exercise.reps}
                      </Text>
                    )}
                    {hasDuration && (
                      <Text style={[styles.metaText, { color: THEME.cyan }]}>
                        · {exerciseDuration}
                      </Text>
                    )}
                    {hasNote && (
                      <Text style={[styles.metaText, { color: THEME.orange }]} numberOfLines={1}>
                        · {logNote}
                      </Text>
                    )}
                  </View>
                </View>
              </TouchableOpacity>

              <View style={styles.actions}>
                {hasSets && !isWarmCool && (
                  <TouchableOpacity
                    style={[styles.ghostBtn, showSetTable && styles.ghostBtnActive]}
                    onPress={toggleSetTable}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  >
                    <Ionicons
                      name={showSetTable ? 'chevron-up' : 'barbell-outline'}
                      size={17}
                      color={showSetTable ? THEME.primary : THEME.textSecondary}
                    />
                  </TouchableOpacity>
                )}
                {alternatives.length > 0 && !isWarmCool && !isRestDay && (
                  <TouchableOpacity
                    style={styles.ghostBtn}
                    onPress={() => setShowSwapModal(true)}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  >
                    <Ionicons name="swap-horizontal" size={17} color={THEME.textSecondary} />
                  </TouchableOpacity>
                )}
                {!isWarmCool && (
                  <TouchableOpacity
                    style={[styles.ghostBtn, hasNote && styles.ghostBtnNote]}
                    onPress={() => { setNoteText(logNote); setShowLog(true); }}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  >
                    <Ionicons
                      name={hasNote ? 'document-text' : 'ellipsis-horizontal'}
                      size={16}
                      color={hasNote ? THEME.orange : THEME.textMuted}
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Row 2: Tactile Set Pills + Dynamic Rest Timer */}
            {hasSets && (
              <View style={styles.trackerRow}>
                <View style={styles.setChipsRow}>
                  {Array.from({ length: targetSetsCount }).map((_, setIdx) => {
                    const setLog = loggedSets.find(s => s.set_index === setIdx);
                    const isSetDone = loggedSets.length > 0
                      ? setLog?.completed === 1
                      : setIdx < effectiveSetsDone;
                    return (
                      <TouchableOpacity
                        key={setIdx}
                        style={[styles.setChip, isSetDone && styles.setChipDone]}
                        onPress={() => handleToggleSet(setIdx)}
                        activeOpacity={0.75}
                      >
                        <Text style={[styles.setChipText, isSetDone && styles.setChipTextDone]}>
                          {isSetDone ? `${setIdx + 1} ✓` : `${setIdx + 1}`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {onTimer && (
                  <TouchableOpacity
                    style={styles.restTimerBtn}
                    onPress={() => {
                      Haptics.selectionAsync();
                      onTimer(`${restSec} sec`);
                    }}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="timer-outline" size={13} color={THEME.orange} />
                    <Text style={styles.restTimerBtnText}>{formatRestBadge(restSec)}</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Timed-Only Action Pill */}
            {hasDuration && onTimer && !hasSets && !isWarmCool && (
              <View style={styles.trackerRow}>
                <TouchableOpacity
                  style={styles.durationBtn}
                  onPress={() => {
                    Haptics.selectionAsync();
                    onTimer(exerciseDuration);
                  }}
                  activeOpacity={0.75}
                >
                  <Ionicons name="play" size={11} color={THEME.cyan} />
                  <Text style={styles.durationBtnText}>Start {exerciseDuration}</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Seamless Integrated Set & Weight Logger */}
            {showSetTable && hasSets && (
              <SetLoggerTable
                targetSetsCount={targetSetsCount}
                loggedSets={loggedSets}
                effectiveSetsDone={effectiveSetsDone}
                prevSessionSets={prevSessionSets}
                setInputs={setInputs}
                onInputChange={handleSetInputChange}
                onToggleSet={handleToggleSet}
                exercise={exercise}
                weekInPhase={weekInPhase}
                onTimer={onTimer}
              />
            )}
          </View>
        )}
      </View>

      <ExerciseSwapModal
        visible={showSwapModal}
        onClose={() => setShowSwapModal(false)}
        currentExercise={exercise}
        alternatives={alternatives}
        onSwap={handleSwap}
      />

      <ExerciseNoteModal
        visible={showLog}
        onClose={() => setShowLog(false)}
        exerciseName={exercise.name}
        noteText={noteText}
        onChangeText={setNoteText}
        onSave={handleSaveNote}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  containerDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.035)',
    borderColor: 'rgba(16, 185, 129, 0.18)',
  },
  containerWarmCool: {
    backgroundColor: THEME.panel,
    borderColor: THEME.borderSubtle,
    paddingVertical: 12,
  },
  containerWarmUp: {
    borderColor: 'rgba(245, 158, 11, 0.18)',
  },
  containerCoolDown: {
    borderColor: 'rgba(56, 189, 248, 0.18)',
  },
  cardInner: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    width: '100%',
  },
  mainTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingRight: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: THEME.borderLight,
    marginRight: 12,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.surfaceSubtle,
  },
  checkboxDone: {
    backgroundColor: THEME.emerald,
    borderColor: THEME.emerald,
  },
  titleArea: {
    flex: 1,
  },
  topTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 2,
    flexWrap: 'wrap',
  },
  muscleLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: THEME.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  rirBadge: {
    fontSize: 10,
    fontWeight: '600',
  },
  name: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    lineHeight: 20,
  },
  nameDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
    flexWrap: 'wrap',
  },
  metaText: {
    fontSize: 12,
    color: THEME.textSecondary,
    fontWeight: '500',
  },
  metaTextDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  actions: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'center',
  },
  ghostBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostBtnActive: {
    backgroundColor: THEME.primary + '16',
  },
  ghostBtnNote: {
    backgroundColor: THEME.orange + '16',
  },
  trackerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginLeft: 36,
  },
  setChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    flex: 1,
    paddingRight: 8,
  },
  setChip: {
    minWidth: 38,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  setChipDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.14)',
    borderColor: 'rgba(16, 185, 129, 0.40)',
  },
  setChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.textSecondary,
  },
  setChipTextDone: {
    color: THEME.emerald,
    fontWeight: '800',
  },
  restTimerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 30,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: THEME.orange + '12',
    borderWidth: 1,
    borderColor: THEME.orange + '32',
  },
  restTimerBtnText: {
    color: THEME.orange,
    fontSize: 11,
    fontWeight: '700',
  },
  durationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: THEME.cyan + '14',
    borderWidth: 1,
    borderColor: THEME.cyan + '33',
  },
  durationBtnText: {
    color: THEME.cyan,
    fontSize: 11.5,
    fontWeight: '700',
  },
});
