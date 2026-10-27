import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  LayoutAnimation, Platform, UIManager, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import { getExerciseAlternatives } from '../../data/exerciseCatalog';

import RoutineCard from './RoutineCard';
import SetLoggerTable from './SetLoggerTable';
import ExerciseSwapModal from './ExerciseSwapModal';
import ExerciseNoteModal from './ExerciseNoteModal';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  try {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  } catch (e) {
    // Ignore in Expo Go or if unsupported
  }
}

// Stable reference so `useEffect` deps don't change identity on every render.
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
  const targetPattern = /(\d+\s*(?:reps|rep|sec|secs|second|seconds|min|mins|minute|minutes|s)\b.*$|each\s+side\s+\d+\s*(?:sec|secs|s|reps?)|each\s+direction\s+\d+\s*reps?)/i;
  const match = trimmed.match(targetPattern);
  if (match) {
    const target = match[0].trim();
    const movement = trimmed.replace(match[0], '').trim().replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, '');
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
      name: trimmed.replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, ''),
      target: '2 min',
      duration: '2 min',
    };
  }
  return {
    name: trimmed.replace(/^[\s\-–—:]+|[\s\-–—:]+$/g, ''),
    target: null,
    duration: null,
  };
}

export function parseRoutineInfo(name) {
  if (typeof name !== 'string') return null;
  const lower = name.toLowerCase();
  const isWarm = lower.includes('warm-up') || lower.includes('warm up') || lower.includes('warmup');
  const isCool = lower.includes('cool-down') || lower.includes('cool down') || lower.includes('cooldown') || lower.includes('stretch');

  if (!isWarm && !isCool && !name.includes(' + ')) {
    return null;
  }

  let mainTitle = '';
  let itemsString = name;

  const routineHeaderMatch = name.match(/^((?:[\w\-]+\s+)*(?:warm-?up|cool-?down|stretching))(?:\s*[:\-–—]\s*)(.+)$/i);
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

export default function ExerciseItem({ exercise, index, total, onTimer }) {
  const {
    workoutCompletions,
    toggleExerciseCompletion,
    updateExerciseSets,
    updateExerciseNote,
    logSet,
    fetchPrevSets,
    swapExerciseInPlan,
    daySetLogs,
  } = useApp();

  const completion = workoutCompletions[index];
  const isCompleted = completion?.completed === 1;
  const setsDone = completion?.sets_completed || 0;
  const logNote = completion?.log_note || '';

  const { title: exTitle, detail: exDetail } = parseExerciseName(exercise.name);
  const routineInfo = useMemo(() => parseRoutineInfo(exercise.name), [exercise.name]);
  const isRoutine = !!(routineInfo && routineInfo.subItems.length > 1);

  const [isCollapsed, setIsCollapsed] = useState(isCompleted);
  const [subItemChecks, setSubItemChecks] = useState(() => {
    if (!routineInfo) return {};
    const init = {};
    routineInfo.subItems.forEach((_, i) => {
      init[i] = isCompleted;
    });
    return init;
  });

  const cardScale = useRef(new Animated.Value(1)).current;
  const checkScale = useRef(new Animated.Value(1)).current;

  const [showLog, setShowLog] = useState(false);
  const [noteText, setNoteText] = useState(logNote);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [showSetTable, setShowSetTable] = useState(false);
  const [prevSessionSets, setPrevSessionSets] = useState([]);
  const [setInputs, setSetInputs] = useState({});

  const hasSets = !!exercise.sets;
  const targetSetsCount = hasSets ? parseInt(exercise.sets) || 1 : 0;
  const exerciseDuration = exercise.duration || (/nasal\s*breathing/i.test(exercise.name) ? '2 min' : null);
  const hasDuration = !!exerciseDuration;
  const hasNote = !!logNote;

  const alternatives = useMemo(() => getExerciseAlternatives(exercise.name), [exercise.name]);
  const loggedSets = daySetLogs[index] || NO_SETS;
  const setsCompletedCount = loggedSets.filter(s => s.completed === 1).length;
  const effectiveSetsDone = setsCompletedCount > 0 ? setsCompletedCount : setsDone;

  const isWarmCool = useMemo(() => {
    const lower = exercise.name.toLowerCase();
    return lower.includes('warm-up') || lower.includes('warm up') ||
      lower.includes('cool-down') || lower.includes('cool down') ||
      lower.includes('stretching') || lower.includes('shadow boxing');
  }, [exercise.name]);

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
    } catch (e) {}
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
          const initialInputs = {};
          sets.forEach((s, sIdx) => {
            initialInputs[sIdx] = { weight: String(s.weight || ''), reps: String(s.reps || '') };
          });
          setSetInputs(prev => ({ ...initialInputs, ...prev }));
        }
      }).catch(e => console.warn('fetchPrevSets error:', e));
    }
  }, [index, hasSets, fetchPrevSets]);

  function animateToggle() {
    Animated.sequence([
      Animated.timing(checkScale, { toValue: 1.3, duration: 120, useNativeDriver: true }),
      Animated.timing(checkScale, { toValue: 1, duration: 100, useNativeDriver: true }),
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

  async function handleSetsDelta(delta) {
    Haptics.selectionAsync();
    const next = Math.max(0, Math.min(targetSetsCount, effectiveSetsDone + delta));

    if (next === targetSetsCount && !isCompleted && targetSetsCount > 0) {
      animateToggle();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await updateExerciseSets(index, next, true);
    } else if (next < targetSetsCount && isCompleted) {
      await updateExerciseSets(index, next, false);
    } else {
      await updateExerciseSets(index, next);
    }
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
    const isDone = existing ? existing.completed === 1 : (setIdx < effectiveSetsDone);
    const currentInput = setInputs[setIdx] || {};

    const prevSet = prevSessionSets[setIdx];
    const weightVal = parseFloat(currentInput.weight) || (prevSet ? prevSet.weight : 0);
    const repsVal = parseInt(currentInput.reps) || (prevSet ? prevSet.reps : parseInt(exercise.reps) || 10);

    const newlyCompleted = !isDone;
    await logSet(index, setIdx, weightVal, repsVal, newlyCompleted);

    let totalDone;
    if (loggedSets.length > 0) {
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

  const setsPct = targetSetsCount > 0 ? Math.round((effectiveSetsDone / targetSetsCount) * 100) : 0;

  return (
    <>
      <Animated.View
        style={[
          styles.container,
          isRoutine && styles.routineCardContainer,
          isCompleted && styles.containerDone,
          isWarmCool && styles.containerWarmCool,
          routineInfo?.isWarmUp && styles.containerWarmUp,
          routineInfo?.isCoolDown && styles.containerCoolDown,
          { transform: [{ scale: cardScale }] },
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
          <View style={styles.cardContentWrapper}>
            <View style={styles.headerRow}>
              <TouchableOpacity style={styles.mainTouchable} onPress={handleToggle} activeOpacity={0.75}>
                <View style={[styles.checkbox, isCompleted && styles.checkboxDone]}>
                  <Animated.View style={{ transform: [{ scale: checkScale }] }}>
                    <Ionicons name="checkmark" size={16} color={THEME.background} />
                  </Animated.View>
                </View>

                <View style={styles.titleArea}>
                  <Text style={[styles.name, isCompleted && styles.nameDone]} numberOfLines={2}>
                    {exTitle}
                  </Text>
                  {exDetail && (
                    <Text style={[styles.nameDetail, isCompleted && styles.nameDetailDone]} numberOfLines={3}>
                      {exDetail}
                    </Text>
                  )}
                </View>
              </TouchableOpacity>

              <View style={styles.actions}>
                {hasDuration && onTimer && (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => onTimer(exerciseDuration)}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  >
                    <Ionicons name="timer-outline" size={18} color={THEME.cyan} />
                  </TouchableOpacity>
                )}
                {hasSets && !isWarmCool && (
                  <TouchableOpacity
                    style={[styles.actionBtn, showSetTable && styles.actionBtnActive]}
                    onPress={toggleSetTable}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  >
                    <Ionicons name="barbell-outline" size={18} color={showSetTable ? THEME.neon : THEME.textSecondary} />
                  </TouchableOpacity>
                )}
                {alternatives.length > 0 && !isWarmCool && (
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => setShowSwapModal(true)}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  >
                    <Ionicons name="swap-horizontal" size={18} color={THEME.cyan} />
                  </TouchableOpacity>
                )}
                {!isWarmCool && (
                  <TouchableOpacity
                    style={[styles.actionBtn, hasNote && styles.actionBtnActive]}
                    onPress={() => { setNoteText(logNote); setShowLog(true); }}
                    hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
                  >
                    <Ionicons
                      name={hasNote ? 'pencil' : 'pencil-outline'}
                      size={18}
                      color={hasNote ? THEME.orange : THEME.textSecondary}
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {(hasDuration || hasSets || hasNote) && (
              <View style={styles.tags}>
                {hasDuration && (
                  <View style={styles.tag}>
                    <Ionicons name="time-outline" size={12} color={THEME.cyan} />
                    <Text style={[styles.tagText, { color: THEME.cyan }]}>{exerciseDuration}</Text>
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
            )}

            {hasSets && (
              <View style={styles.setChipsContainer}>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.setChipsScroll}
                >
                  {Array.from({ length: targetSetsCount }).map((_, setIdx) => {
                    const setLog = loggedSets.find(s => s.set_index === setIdx);
                    const isSetDone = setLog ? setLog.completed === 1 : (setIdx < effectiveSetsDone);
                    return (
                      <TouchableOpacity
                        key={setIdx}
                        style={[
                          styles.setChip,
                          isSetDone && styles.setChipDone,
                        ]}
                        onPress={() => handleToggleSet(setIdx)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.setChipText, isSetDone && styles.setChipTextDone]}>
                          {setIdx + 1}: {exercise.reps || '10'} {isSetDone ? '✓' : ''}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}

                  {onTimer && (
                    <TouchableOpacity
                      style={styles.restTimerChip}
                      onPress={() => {
                        Haptics.selectionAsync();
                        onTimer('60 sec');
                      }}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="timer-outline" size={12} color={THEME.orange} />
                      <Text style={styles.restTimerChipText}>60s</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={[styles.tableToggleChip, showSetTable && styles.tableToggleChipActive]}
                    onPress={toggleSetTable}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name="barbell-outline"
                      size={12}
                      color={showSetTable ? THEME.neon : THEME.textMuted}
                    />
                    <Text style={[styles.tableToggleChipText, showSetTable && { color: THEME.neon }]}>
                      {showSetTable ? 'Hide' : 'Log kg'}
                    </Text>
                  </TouchableOpacity>
                </ScrollView>
              </View>
            )}
          </View>
        )}
      </Animated.View>

      {showSetTable && hasSets && (
        <SetLoggerTable
          targetSetsCount={targetSetsCount}
          loggedSets={loggedSets}
          prevSessionSets={prevSessionSets}
          setInputs={setInputs}
          onInputChange={handleSetInputChange}
          onToggleSet={handleToggleSet}
          exercise={exercise}
          onTimer={onTimer}
        />
      )}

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
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
  },
  routineCardContainer: {
    flexDirection: 'column',
  },
  containerDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.04)',
    borderColor: 'rgba(16, 185, 129, 0.22)',
  },
  containerWarmCool: {
    backgroundColor: THEME.panel,
    borderColor: THEME.border,
  },
  containerWarmUp: {
    borderColor: THEME.orange + '33',
  },
  containerCoolDown: {
    borderColor: THEME.cyan + '33',
  },
  cardContentWrapper: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  mainTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 8,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: THEME.borderLight,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  checkboxDone: {
    backgroundColor: THEME.emerald,
    borderColor: THEME.emerald,
  },
  titleArea: {
    flex: 1,
  },
  name: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  nameDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  nameDetail: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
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
    marginLeft: 36,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.surfaceSubtle,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  setChipsContainer: {
    marginTop: 10,
    paddingLeft: 36,
  },
  setChipsScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  setChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  setChipDone: {
    backgroundColor: THEME.emerald + '1c',
    borderColor: THEME.emerald + '66',
  },
  setChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  setChipTextDone: {
    color: THEME.emerald,
    fontWeight: '700',
  },
  restTimerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    backgroundColor: THEME.orange + '14',
    borderWidth: 1,
    borderColor: THEME.orange + '33',
  },
  restTimerChipText: {
    color: THEME.orange,
    fontSize: 11,
    fontWeight: '700',
  },
  tableToggleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  tableToggleChipActive: {
    backgroundColor: THEME.neon + '16',
    borderColor: THEME.neon + '44',
  },
  tableToggleChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: THEME.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  actionBtnActive: {
    borderColor: THEME.orange,
    backgroundColor: THEME.orange + '14',
  },
});
