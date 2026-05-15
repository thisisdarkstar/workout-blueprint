import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';

export default function MealItem({ meal }) {
  const { mealCompletions, toggleMeal } = useApp();

  const completedCount = meal.items.filter((_, i) => {
    const key = `${meal.id}-${i}`;
    return mealCompletions[key]?.completed === 1;
  }).length;

  const allDone = completedCount === meal.items.length;

  return (
    <View style={[styles.container, allDone && styles.containerDone]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.icon}>{meal.icon}</Text>
          <Text style={styles.mealLabel}>{meal.label}</Text>
        </View>
        <Text style={styles.counter}>
          {completedCount}/{meal.items.length}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${meal.items.length > 0 ? (completedCount / meal.items.length) * 100 : 0}%` }]} />
      </View>

      {/* Items */}
      {meal.items.map((item, i) => {
        const key = `${meal.id}-${i}`;
        const done = mealCompletions[key]?.completed === 1;
        return (
          <TouchableOpacity
            key={key}
            style={styles.item}
            onPress={() => toggleMeal(meal.id, i)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, done && styles.checkboxDone]}>
              {done && <Ionicons name="checkmark" size={12} color={THEME.background} />}
            </View>
            <Text style={[styles.itemText, done && styles.itemTextDone]}>{item}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.card, borderRadius: 12, padding: SPACING.md,
    marginBottom: SPACING.sm, borderWidth: 1, borderColor: THEME.border,
  },
  containerDone: { borderColor: THEME.neon + '44', backgroundColor: THEME.neon + '08' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  icon: { fontSize: 20 },
  mealLabel: { color: THEME.text, fontSize: FONTS.md, fontWeight: 'bold' },
  counter: { color: THEME.textSecondary, fontSize: FONTS.xs },
  progressTrack: { height: 3, backgroundColor: THEME.border, borderRadius: 2, marginBottom: SPACING.sm },
  progressFill: { height: '100%', backgroundColor: THEME.neon, borderRadius: 2 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: 10 },
  checkbox: {
    width: 20, height: 20, borderRadius: 4, borderWidth: 2,
    borderColor: THEME.border, alignItems: 'center', justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: THEME.neon, borderColor: THEME.neon },
  itemText: { color: THEME.text, fontSize: FONTS.sm, flex: 1 },
  itemTextDone: { color: THEME.textSecondary, textDecorationLine: 'line-through' },
});
