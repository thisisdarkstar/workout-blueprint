import React, { useRef, useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated,
  LayoutAnimation, UIManager, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  try {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  } catch (e) {
    // Ignore in Expo Go or if unsupported
  }
}

function allDoneCount(meal, completions) {
  return meal.items.filter((_, i) => completions[`${meal.id}-${i}`]?.completed === 1).length;
}

function MealCheckboxRow({ item, index, mealId, done, onToggle }) {
  const scaleAnim = useRef(new Animated.Value(done ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: done ? 1 : 0,
      friction: 5,
      tension: 90,
      useNativeDriver: true,
    }).start();
  }, [done]);

  const isObj = typeof item === 'object' && item !== null;
  const name = isObj ? item.name : item;
  const portion = isObj ? item.portion : null;
  const calories = isObj ? item.calories : null;
  const protein = isObj ? item.protein : null;

  return (
    <TouchableOpacity
      style={[styles.item, done && styles.itemDoneBg]}
      onPress={onToggle}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, done && styles.checkboxDone]}>
        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Ionicons name="checkmark" size={12} color={THEME.background} />
        </Animated.View>
      </View>

      <View style={styles.itemContent}>
        <View style={styles.itemNameRow}>
          <Text style={[styles.itemText, done && styles.itemTextDone]}>{name}</Text>
          {(calories != null || protein != null) && (
            <View style={styles.macroPill}>
              {calories != null && <Text style={styles.macroPillCal}>{calories} kcal</Text>}
              {protein != null && <Text style={styles.macroPillPro}>{protein}g P</Text>}
            </View>
          )}
        </View>

        {portion && (
          <View style={styles.portionRow}>
            <Text style={styles.portionIcon}>🥄</Text>
            <Text style={[styles.portionText, done && styles.portionTextDone]}>{portion}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

function MealItem({ meal }) {
  const { mealCompletions, toggleMeal } = useApp();
  const [expanded, setExpanded] = useState(allDoneCount(meal, mealCompletions) < meal.items.length);
  const chevronAnim = useRef(new Animated.Value(expanded ? 1 : 0)).current;

  const completedCount = meal.items.filter((_, i) => {
    const key = `${meal.id}-${i}`;
    return mealCompletions[key]?.completed === 1;
  }).length;

  const allDone = completedCount === meal.items.length && meal.items.length > 0;

  const pctVal = meal.items.length > 0 ? (completedCount / meal.items.length) * 100 : 0;
  const animWidth = useRef(new Animated.Value(pctVal)).current;

  useEffect(() => {
    Animated.timing(animWidth, { toValue: pctVal, duration: 300, useNativeDriver: false }).start();
  }, [pctVal]);

  const { totalCals, totalPro, consumedCals, consumedPro } = useMemo(() => {
    let tCal = 0;
    let tPro = 0;
    let cCal = 0;
    let cPro = 0;

    meal.items.forEach((item, i) => {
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
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Animated.timing(chevronAnim, {
      toValue: expanded ? 0 : 1,
      duration: 250,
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
                  <Text style={styles.suggestedCal}>🔥 ~{totalCals} kcal</Text>
                )}
                {totalPro > 0 && (
                  <Text style={styles.suggestedPro}>🥩 ~{totalPro}g protein</Text>
                )}
              </View>
            )}
          </View>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.counterBadge}>
            <Text style={styles.counter}>
              {completedCount}/{meal.items.length}
            </Text>
          </View>
          <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
            <Ionicons name="chevron-down" size={18} color={THEME.textSecondary} />
          </Animated.View>
        </View>
      </TouchableOpacity>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            { width: animWidth.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) },
            allDone && { backgroundColor: THEME.neon },
          ]}
        />
      </View>

      {/* Real-time consumed vs target text */}
      {totalCals > 0 && (
        <View style={styles.consumedBar}>
          <Text style={styles.consumedText}>
            Logged: <Text style={{ color: THEME.neon, fontWeight: '700' }}>{consumedCals}</Text> / {totalCals} kcal
            {totalPro > 0 && ` · ${consumedPro} / ${totalPro}g protein`}
          </Text>
          {allDone && <Text style={styles.allDoneBadge}>✓ Meal Complete</Text>}
        </View>
      )}

      {/* Items — collapsible */}
      {expanded && (
        <View style={styles.itemsList}>
          {meal.items.map((item, i) => {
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
    borderRadius: 14,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  containerDone: {
    borderColor: THEME.neon + '44',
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  icon: {
    fontSize: 24,
  },
  mealLabel: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  suggestedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  suggestedCal: {
    color: THEME.orange,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  suggestedPro: {
    color: THEME.cyan,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  counterBadge: {
    backgroundColor: THEME.panel,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  counter: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
  progressTrack: {
    height: 5,
    backgroundColor: THEME.border,
    borderRadius: 3,
    marginBottom: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: THEME.emerald,
    borderRadius: 2,
  },
  consumedBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  consumedText: {
    color: THEME.textMuted,
    fontSize: 11,
  },
  allDoneBadge: {
    color: THEME.emerald,
    fontSize: 11,
    fontWeight: '700',
  },
  itemsList: {
    marginTop: 4,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    gap: 10,
  },
  itemDoneBg: {
    opacity: 0.8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: THEME.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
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
    justifyContent: 'space-between',
    alignItems: 'center',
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
    gap: 4,
    marginLeft: 6,
  },
  macroPillCal: {
    backgroundColor: THEME.orange + '22',
    color: THEME.orange,
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  macroPillPro: {
    backgroundColor: THEME.cyan + '22',
    color: THEME.cyan,
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  portionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  portionIcon: {
    fontSize: 11,
  },
  portionText: {
    color: THEME.textSecondary,
    fontSize: 11,
  },
  portionTextDone: {
    color: THEME.textMuted,
  },
});

export default React.memo(MealItem);
