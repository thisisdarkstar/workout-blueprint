import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, RADII } from '../../constants/theme';
import { computeOverloadTarget } from '../../utils/planGenerator';

export default function SetLoggerTable({
  targetSetsCount,
  loggedSets = [],
  effectiveSetsDone = 0,
  prevSessionSets = [],
  setInputs = {},
  onInputChange,
  onToggleSet,
  exercise,
  weekInPhase = 1,
  onTimer,
}) {
  const overload = computeOverloadTarget(exercise, prevSessionSets, weekInPhase);
  const bannerText = overload?.detail || exercise?.overloadTip || (
    prevSessionSets.length > 0
      ? 'Aim for +1 rep or +2.5kg vs previous session'
      : 'Baseline: Calibrate clean working weight at target RIR'
  );
  const bannerToneColor =
    overload?.tone === 'emerald' ? THEME.emerald
      : overload?.tone === 'indigo' ? THEME.accent
      : THEME.primary;

  const recommendedRestSec = exercise?.restSec || 90;
  const presets = Array.from(new Set([60, recommendedRestSec, 90, 120, 150]))
    .sort((a, b) => a - b)
    .slice(0, 4)
    .map(sec => ({
      label: sec >= 120 && sec % 60 === 0 ? `${sec / 60}m` : sec === 150 ? '2m30' : `${sec}s`,
      val: `${sec} sec`,
      isRec: sec === recommendedRestSec,
    }));

  return (
    <View style={styles.setTableSection}>
      {/* Live Double Progression Cue */}
      <View style={[styles.guidanceBanner, { backgroundColor: bannerToneColor + '12', borderColor: bannerToneColor + '28' }]}>
        <Ionicons name="trending-up-outline" size={14} color={bannerToneColor} />
        <Text style={[styles.guidanceText, { color: bannerToneColor }]} numberOfLines={2}>
          {bannerText}
        </Text>
      </View>

      {exercise?.instructions ? (
        <Text style={styles.cueHint} numberOfLines={2}>
          Form: {exercise.instructions}
        </Text>
      ) : null}

      <View style={styles.setTableHeader}>
        <Text style={styles.setColSet}>SET</Text>
        <Text style={styles.setColPrev}>LAST</Text>
        <Text style={styles.setColInput}>KG</Text>
        <Text style={styles.setColInput}>REPS</Text>
        <Text style={styles.setColCheck}>✓</Text>
      </View>

      {Array.from({ length: targetSetsCount }).map((_, setIdx) => {
        const setLog = loggedSets.find(s => s.set_index === setIdx);
        const isSetDone = loggedSets.length > 0
          ? setLog?.completed === 1
          : setIdx < effectiveSetsDone;
        const prevSet = prevSessionSets[setIdx];
        const currentInput = setInputs[setIdx] || { weight: '', reps: '' };

        return (
          <View key={setIdx} style={[styles.setTableRow, isSetDone && styles.setTableRowDone]}>
            <View style={styles.setColSet}>
              <Text style={[styles.setNumText, isSetDone && { color: THEME.emerald }]}>{setIdx + 1}</Text>
            </View>

            <View style={styles.setColPrev}>
              <Text style={styles.setPrevText}>
                {prevSet ? `${prevSet.weight}×${prevSet.reps}` : '—'}
              </Text>
            </View>

            <View style={styles.setColInput}>
              <TextInput
                style={[styles.setNumberInput, isSetDone && styles.setNumberInputDone]}
                value={currentInput.weight}
                onChangeText={v => onInputChange(setIdx, 'weight', v)}
                placeholder={
                  weekInPhase === 4 && overload?.suggestedWeight > 0
                    ? String(overload.suggestedWeight)
                    : (prevSet?.weight ? String(prevSet.weight) : '0')
                }
                placeholderTextColor={THEME.textMuted}
                keyboardType="decimal-pad"
                returnKeyType="done"
                maxLength={5}
              />
            </View>

            <View style={styles.setColInput}>
              <TextInput
                style={[styles.setNumberInput, isSetDone && styles.setNumberInputDone]}
                value={currentInput.reps}
                onChangeText={v => onInputChange(setIdx, 'reps', v)}
                placeholder={
                  weekInPhase === 4 && overload?.suggestedReps > 0
                    ? String(overload.suggestedReps)
                    : (prevSet?.reps ? String(prevSet.reps) : String(parseInt(exercise.reps, 10) || 10))
                }
                placeholderTextColor={THEME.textMuted}
                keyboardType="number-pad"
                returnKeyType="done"
                maxLength={3}
              />
            </View>

            <View style={styles.setColCheck}>
              <TouchableOpacity
                style={[styles.setCheckCircle, isSetDone && styles.setCheckCircleDone]}
                onPress={() => onToggleSet(setIdx)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.75}
              >
                <Ionicons
                  name="checkmark"
                  size={13}
                  color={isSetDone ? '#08090d' : THEME.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      {/* Science-Based Rest Presets */}
      {onTimer && (
        <View style={styles.tableFooter}>
          <Text style={styles.tableFooterText}>Rest</Text>
          <View style={styles.restPillGroup}>
            {presets.map(preset => (
              <TouchableOpacity
                key={preset.label}
                style={[styles.tableRestPill, preset.isRec && styles.tableRestPillRec]}
                onPress={() => {
                  Haptics.selectionAsync();
                  onTimer(preset.val);
                }}
                activeOpacity={0.75}
              >
                <Ionicons
                  name="timer-outline"
                  size={11}
                  color={preset.isRec ? THEME.orange : THEME.textSecondary}
                />
                <Text style={[styles.tableRestPillText, preset.isRec && { color: THEME.orange }]}>
                  {preset.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  setTableSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: THEME.borderSubtle,
  },
  guidanceBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADII.sm,
    borderWidth: 1,
    marginBottom: 8,
  },
  guidanceText: {
    fontSize: 11,
    fontWeight: '600',
    flex: 1,
    lineHeight: 15,
  },
  cueHint: {
    color: THEME.textMuted,
    fontSize: 11,
    lineHeight: 15,
    marginBottom: 10,
  },
  setTableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderSubtle,
    marginBottom: 4,
  },
  setColSet: {
    width: 30,
    alignItems: 'center',
    justifyContent: 'center',
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  setColPrev: {
    flex: 1.05,
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  setColInput: {
    flex: 1,
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  setColCheck: {
    width: 38,
    alignItems: 'center',
    justifyContent: 'center',
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  setTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: RADII.sm,
  },
  setTableRowDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  setNumText: {
    color: THEME.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  setPrevText: {
    color: THEME.textMuted,
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  setNumberInput: {
    height: 34,
    borderRadius: 8,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
    color: THEME.text,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    marginHorizontal: 3,
    paddingVertical: 0,
    fontVariant: ['tabular-nums'],
  },
  setNumberInputDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.09)',
    borderColor: 'rgba(16, 185, 129, 0.35)',
    color: THEME.emerald,
  },
  setCheckCircle: {
    width: 26,
    height: 26,
    borderRadius: 7,
    borderWidth: 1.3,
    borderColor: THEME.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.surfaceSubtle,
  },
  setCheckCircleDone: {
    backgroundColor: THEME.emerald,
    borderColor: THEME.emerald,
  },
  tableFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: THEME.borderSubtle,
  },
  tableFooterText: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  restPillGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tableRestPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: THEME.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  tableRestPillRec: {
    backgroundColor: THEME.orange + '14',
    borderColor: THEME.orange + '36',
  },
  tableRestPillText: {
    color: THEME.textSecondary,
    fontSize: 10.5,
    fontWeight: '700',
  },
});
