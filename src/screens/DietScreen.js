import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import DayNavigator from '../components/DayNavigator';
import MealItem from '../components/MealItem';
import WaterTracker from '../components/WaterTracker';
import DailyNotes from '../components/DailyNotes';

export default function DietScreen() {
  const { currentDay, mealCompletions, waterGlasses, waterTarget, getEffectiveDiet } = useApp();

  const dietPlan = useMemo(() => getEffectiveDiet(currentDay), [currentDay, getEffectiveDiet]);
  const [refreshing, setRefreshing] = useState(false);
  // Count completed meal items
  const totalItems = dietPlan.meals.reduce((sum, meal) => sum + meal.items.length, 0);
  const completedItems = dietPlan.meals.reduce((sum, meal) => {
    return sum + meal.items.filter((_, i) => mealCompletions[`${meal.id}-${i}`]?.completed === 1).length;
  }, 0);
  const pct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const animWidth = useRef(new Animated.Value(pct)).current;
  useEffect(() => {
    Animated.timing(animWidth, { toValue: pct, duration: 400, useNativeDriver: false }).start();
  }, [pct]);

  const targets = dietPlan.targets;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <DayNavigator />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.neon} colors={[THEME.neon]} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>{dietPlan.label}</Text>
            <Text style={styles.subtitle}>{completedItems}/{totalItems} items checked</Text>
          </View>
          <View style={styles.pctBadge}>
            <Text style={styles.pctText}>{pct}%</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: animWidth.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]} />
        </View>

        {/* Targets */}
        <View style={styles.targetsGrid}>
          <TargetBox label="Calories" value={`${targets.calories.min}-${targets.calories.max}`} unit="kcal" color={THEME.orange} />
          <TargetBox label="Protein" value={`${targets.protein.min}-${targets.protein.max}`} unit="g" color={THEME.cyan} />
          <TargetBox label="Water" value={`${targets.water.min}-${targets.water.max}`} unit="L" color="#4fc3f7" />
          <TargetBox label="Sleep" value={`${targets.sleep.min}+`} unit="hrs" color={THEME.accent} />
        </View>

        {/* Water quick status */}
        <View style={styles.waterBar}>
          <Text style={styles.waterLabel}>💧 Water today: {waterGlasses}/{waterTarget} glasses</Text>
          <View style={styles.waterTrack}>
            <View style={[styles.waterFill, { width: `${Math.min((waterGlasses / waterTarget) * 100, 100)}%` }]} />
          </View>
        </View>

        {/* Meal Cards */}
        {dietPlan.meals.map(meal => (
          <MealItem key={meal.id} meal={meal} />
        ))}

        <View style={{ height: 220 }} />
      </ScrollView>

      <WaterTracker />
      <DailyNotes />
    </SafeAreaView>
  );
}

function TargetBox({ label, value, unit, color }) {
  return (
    <View style={[targetStyles.box, { borderTopColor: color }]}>
      <Text
        style={[targetStyles.valueUnit, { color }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.55}
      >
        {value} {unit}
      </Text>
      <Text style={targetStyles.label}>{label}</Text>
    </View>
  );
}

const targetStyles = StyleSheet.create({
  box: {
    flex: 1, backgroundColor: THEME.card, borderRadius: 10, padding: 10,
    alignItems: 'center', justifyContent: 'center',
    borderTopWidth: 2, borderWidth: 1, borderColor: THEME.border,
    minHeight: 64,
  },
  valueUnit: { fontSize: FONTS.md, fontWeight: 'bold', width: '100%', textAlign: 'center' },
  label: { color: THEME.textSecondary, fontSize: 10, marginTop: 3, textAlign: 'center' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  headerLeft: {},
  title: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  subtitle: { color: THEME.textSecondary, fontSize: FONTS.sm, marginTop: 2 },
  pctBadge: {
    width: 52, height: 52, borderRadius: 26, borderWidth: 2,
    borderColor: THEME.neon, alignItems: 'center', justifyContent: 'center',
  },
  pctText: { color: THEME.neon, fontSize: FONTS.md, fontWeight: 'bold' },
  progressTrack: { height: 4, backgroundColor: THEME.border, borderRadius: 2, marginBottom: SPACING.md },
  progressFill: { height: '100%', backgroundColor: THEME.neon, borderRadius: 2 },
  targetsGrid: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  waterBar: { backgroundColor: THEME.card, borderRadius: 10, padding: 12, marginBottom: SPACING.md, borderWidth: 1, borderColor: THEME.border },
  waterLabel: { color: THEME.text, fontSize: FONTS.sm, marginBottom: 8 },
  waterTrack: { height: 6, backgroundColor: THEME.border, borderRadius: 3 },
  waterFill: { height: '100%', backgroundColor: '#4fc3f7', borderRadius: 3 },
});
