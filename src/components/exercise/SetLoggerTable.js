import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, RADII } from '../../constants/theme';

export default function SetLoggerTable({
  targetSetsCount,
  loggedSets = [],
  prevSessionSets = [],
  setInputs = {},
  onInputChange,
  onToggleSet,
  exercise,
  onTimer,
}) {
  return (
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
                onChangeText={v => onInputChange(setIdx, 'weight', v)}
                placeholder={prevSet?.weight ? String(prevSet.weight) : '0'}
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
                placeholder={prevSet?.reps ? String(prevSet.reps) : String(parseInt(exercise.reps) || 10)}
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
                activeOpacity={0.7}
              >
                <Ionicons
                  name="checkmark"
                  size={15}
                  color={isSetDone ? THEME.background : THEME.textMuted}
                />
              </TouchableOpacity>
            </View>
          </View>
        );
      })}

      {/* Quick Rest Timer Bar */}
      {onTimer && (
        <View style={styles.tableFooter}>
          <Text style={styles.tableFooterText}>Rest Interval:</Text>
          <View style={styles.restPillGroup}>
            {[
              { label: '30s', val: '30 sec' },
              { label: '60s', val: '60 sec' },
              { label: '90s', val: '90 sec' },
              { label: '2m', val: '2 min' },
            ].map(preset => (
              <TouchableOpacity
                key={preset.label}
                style={styles.tableRestPill}
                onPress={() => {
                  Haptics.selectionAsync();
                  onTimer(preset.val);
                }}
                activeOpacity={0.7}
              >
                <Ionicons name="timer-outline" size={11} color={THEME.cyan} />
                <Text style={styles.tableRestPillText}>{preset.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  setTableCard: {
    marginTop: 6,
    marginBottom: 8,
    borderRadius: RADII.md,
    backgroundColor: THEME.panel,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 10,
    overflow: 'hidden',
  },
  setTableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
    marginBottom: 4,
  },
  setColSet: {
    width: 34,
    alignItems: 'center',
    justifyContent: 'center',
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  setColPrev: {
    flex: 1.2,
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  setColInput: {
    flex: 1.1,
    alignItems: 'center',
    justifyContent: 'center',
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  setColCheck: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  setTableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    borderRadius: RADII.sm,
    marginVertical: 1,
  },
  setTableRowDone: {
    backgroundColor: THEME.neon + '0d',
  },
  setNumText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
    textAlign: 'center',
  },
  setPrevText: {
    color: THEME.textSecondary,
    fontSize: 11,
    textAlign: 'center',
  },
  setNumberInput: {
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: RADII.sm,
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 3,
    paddingHorizontal: 4,
    width: '85%',
  },
  setNumberInputDone: {
    borderColor: THEME.neon + '44',
  },
  setCheckCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.surface,
  },
  setCheckCircleDone: {
    backgroundColor: THEME.neon,
    borderColor: THEME.neon,
  },
  tableFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  tableFooterText: {
    color: THEME.textSecondary,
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
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  tableRestPillText: {
    color: THEME.cyan,
    fontSize: 10,
    fontWeight: '700',
  },
});
