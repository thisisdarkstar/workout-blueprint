import React, { useRef, useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  LayoutAnimation, UIManager, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  try {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  } catch (e) {
    // Ignore in Expo Go or if unsupported
  }
}

function allDoneCount(meal, completions) {
  return (meal.items || []).filter((_, i) => completions[`${meal.id}-${i}`]?.completed === 1).length;
}

function MealCheckboxRow({ item, index, mealId, done, onToggle }) {
  const scaleAnim = useRef(new Animated.Value(done ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: done ? 1 : 0,
      friction: 6,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [done]);

  const isObj = typeof item === 'object' && item !== null;
  const name = isObj ? item.name : item;
  const portion = isObj ? item.portion : null;
  const calories = isObj ? item.calories : null;
  const protein = isObj ? item.protein : null;
  const fiber = isObj ? item.fiber : null;

  return (
    <TouchableOpacity
      style={[styles.item, done && styles.itemDoneBg]}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, done && styles.checkboxDone]}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Ionicons name="checkmark" size={12} color="#090a0f" />
        </Animated.View>
      </View>

      <View style={styles.itemContent}>
        <View style={styles.itemNameRow}>
          <Text style={[styles.itemText, done && styles.itemTextDone]}>{name}</Text>
          {(calories != null || protein != null) && (
            <View style={styles.macroPill}>
              {calories != null && <Text style={styles.macroPillCal}>{calories} kcal</Text>}
              {protein != null && <Text style={styles.macroPillPro}>{protein}g P</Text>}
              {fiber != null && fiber > 0 && <Text style={styles.macroPillFib}>{fiber}g Fib</Text>}
            </View>
          )}
        </View>

        {portion && (
          <View style={styles.portionRow}>
            <Text style={[styles.portionText, done && styles.portionTextDone]}>{portion}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function MealItem({ meal }) {
  const { mealCompletions, toggleMeal } = useApp();
  const [expanded, setExpanded] = useState(allDoneCount(meal, mealCompletions) < (meal.items || []).length);
  const chevronAnim = useRef(new Animated.Value(expanded ? 1 : 0)).current;

  const completedCount = (meal.items || []).filter((_, i) => {
    const key = `${meal.id}-${i}`;
    return mealCompletions[key]?.completed === 1;
  }).length;

  const allDone = completedCount === (meal.items || []).length && (meal.items || []).length > 0;
  const pctVal = (meal.items || []).length > 0 ? (completedCount / meal.items.length) * 100 : 0;
  const animWidth = useRef(new Animated.Value(pctVal)).current;

  useEffect(() => {
    Animated.timing(animWidth, { toValue: pctVal, duration: 300, useNativeDriver: false }).start();
  }, [pctVal]);

  const { totalCals, totalPro, consumedCals, consumedPro } = useMemo(() => {
    let tCal = 0;
    let tPro = 0;
    let cCal = 0;
    let cPro = 0;

    (meal.items || []).forEach((item, i) => {
      const isObj = typeof item === 'object' && item !== null;
      const cal = isObj ? item.calories || 0 : 0;
      const pro = isObj ? item.protein || 0 : 0;
      tCal += cal;
      tPro += pro;
      if (mealCompletions[`${meal.id}-${i}`]?.completed === 1) {
        cCal += cal;
        cPro += pro;
      }
    });

    return {
      totalCals: meal.suggestedCalories || tCal,
      totalPro: meal.suggestedProtein || tPro,
      consumedCals: cCal,
      consumedPro: cPro,
    };
  }, [meal, mealCompletions]);

  function toggleExpand() {
    try {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch (e) {}
    Animated.timing(chevronAnim, {
      toValue: expanded ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
    setExpanded(e => !e);
  }

  const chevronRotate = chevronAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  return (
    <View style={[styles.container, allDone && styles.containerDone]}>
      {/* Header */}
      <TouchableOpacity style={styles.header} onPress={toggleExpand} activeOpacity={0.7}>
        <View style={styles.headerLeft}>
          <Text style={styles.icon}>{meal.icon}</Text>
          <View>
            <Text style={styles.mealLabel}>{meal.label}</Text>
            {(totalCals > 0 || totalPro > 0) && (
              <View style={styles.suggestedBadgeRow}>
                {totalCals > 0 && (
                  <Text style={styles.suggestedCal}>~{totalCals} kcal</Text>
                )}
                {totalPro > 0 && (
                  <Text style={styles.suggestedPro}>· ~{totalPro}g protein</Text>
                )}
              </View>
            )}
          </View>
        </View>

        <View style={styles.headerRight}>
          <View style={[styles.counterBadge, allDone && styles.counterBadgeDone]}>
            <Text style={[styles.counter, allDone && styles.counterDone]}>
              {completedCount}/{(meal.items || []).length}
            </Text>
          </View>
          <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
            <Ionicons name="chevron-down" size={16} color={THEME.textMuted} />
          </Animated.View>
        </View>
      </TouchableOpacity>

      {/* Modern thin progress track */}
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            { width: animWidth.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) },
            allDone && { backgroundColor: THEME.emerald },
          ]}
        />
      </View>

      {/* Real-time logged vs target */}
      {totalCals > 0 && (
        <View style={styles.consumedBar}>
          <Text style={styles.consumedText}>
            Logged: <Text style={{ color: THEME.text, fontWeight: '700' }}>{consumedCals}</Text> / {totalCals} kcal
            {totalPro > 0 && ` · ${consumedPro}g protein`}
          </Text>
          {allDone && (
            <View style={styles.allDonePill}>
              <Ionicons name="checkmark" size={11} color={THEME.emerald} />
              <Text style={styles.allDoneText}>Complete</Text>
            </View>
          )}
        </View>
      )}

      {/* Items list */}
      {expanded && (
        <View style={styles.itemsList}>
          {(meal.items || []).map((item, i) => {
            const key = `${meal.id}-${i}`;
            const done = mealCompletions[key]?.completed === 1;
            return (
              <MealCheckboxRow
                key={key}
                item={item}
                index={i}
                mealId={meal.id}
                done={done}
                onToggle={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  toggleMeal(meal.id, i);
                }}
              />
            );
          })}
        </View>
      )}
    </View>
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
  containerDone: {
    borderColor: THEME.cardBorder,
    backgroundColor: THEME.panel,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  icon: {
    fontSize: 22,
  },
  mealLabel: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  suggestedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  suggestedCal: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  suggestedPro: {
    color: THEME.textMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  counterBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
    backgroundColor: THEME.surfaceHighlight,
  },
  counterBadgeDone: {
    backgroundColor: THEME.emerald + '18',
  },
  counter: {
    color: THEME.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  counterDone: {
    color: THEME.emerald,
  },
  progressTrack: {
    height: 3,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 1.5,
    overflow: 'hidden',
    marginVertical: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.primary,
    borderRadius: 1.5,
  },
  consumedBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    paddingBottom: 2,
  },
  consumedText: {
    color: THEME.textSecondary,
    fontSize: 11,
  },
  allDonePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  allDoneText: {
    color: THEME.emerald,
    fontSize: 11,
    fontWeight: '600',
  },
  itemsList: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.borderSubtle,
    paddingTop: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 9,
    paddingHorizontal: 8,
    borderRadius: RADII.sm,
  },
  itemDoneBg: {
    opacity: 0.7,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: THEME.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkboxDone: {
    backgroundColor: THEME.emerald,
    borderColor: THEME.emerald,
  },
  itemContent: {
    flex: 1,
  },
  itemNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '500',
    flex: 1,
  },
  itemTextDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  macroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  macroPillCal: {
    color: THEME.orange,
    fontSize: 10,
    fontWeight: '600',
  },
  macroPillPro: {
    color: THEME.primary,
    fontSize: 10,
    fontWeight: '600',
  },
  macroPillFib: {
    color: THEME.fiber,
    fontSize: 10,
    fontWeight: '600',
  },
  portionRow: {
    marginTop: 3,
  },
  portionText: {
    color: THEME.textSecondary,
    fontSize: 11,
  },
  portionTextDone: {
    color: THEME.textMuted,
  },
});
