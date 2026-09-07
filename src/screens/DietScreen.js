import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import DayNavigator from '../components/DayNavigator';
import MealItem from '../components/MealItem';
import WaterTracker from '../components/WaterTracker';
import DailyNotes from '../components/DailyNotes';
import SpeedDialFab from '../components/SpeedDialFab';

export default function DietScreen() {
  const { currentDay, mealCompletions, waterGlasses, waterTarget, getEffectiveDiet, dailyNote, userProfile } = useApp();

  const [waterVisible, setWaterVisible] = useState(false);
  const [notesVisible, setNotesVisible] = useState(false);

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

  // Calorie & Protein Totals Tracking
  const { loggedCals, targetCals, loggedPro, targetPro } = useMemo(() => {
    let lCal = 0;
    let lPro = 0;
    let tCal = 0;
    let tPro = 0;

    dietPlan.meals.forEach((meal) => {
      let mealCals = 0;
      let mealPro = 0;
      meal.items.forEach((item, i) => {
        const isObj = typeof item === 'object' && item !== null;
        const c = isObj
          ? (item.calories || 0)
          : Math.round(((targets.calories?.min || 1800) / (dietPlan.meals.length * Math.max(1, meal.items.length))));
        const p = isObj
          ? (item.protein || 0)
          : Math.round(((targets.protein?.min || 120) / (dietPlan.meals.length * Math.max(1, meal.items.length))));
        mealCals += c;
        mealPro += p;
        if (mealCompletions[`${meal.id}-${i}`]?.completed === 1) {
          lCal += c;
          lPro += p;
        }
      });
      tCal += meal.suggestedCalories || mealCals;
      tPro += meal.suggestedProtein || mealPro;
    });

    return {
      loggedCals: lCal,
      targetCals: tCal || targets.calories.max,
      loggedPro: lPro,
      targetPro: tPro || targets.protein.max,
    };
  }, [dietPlan, mealCompletions, targets]);

  const calPct = targetCals > 0 ? Math.min(100, Math.round((loggedCals / targetCals) * 100)) : 0;
  const proPct = targetPro > 0 ? Math.min(100, Math.round((loggedPro / targetPro) * 100)) : 0;

  const animCal = useRef(new Animated.Value(calPct)).current;
  const animPro = useRef(new Animated.Value(proPct)).current;

  useEffect(() => {
    Animated.timing(animCal, { toValue: calPct, duration: 400, useNativeDriver: false }).start();
  }, [calPct]);

  useEffect(() => {
    Animated.timing(animPro, { toValue: proPct, duration: 400, useNativeDriver: false }).start();
  }, [proPct]);

  const hasNote = !!dailyNote?.note;
  const fabActions = useMemo(() => [
    {
      id: 'notes',
      icon: hasNote ? 'document-text' : 'document-text-outline',
      color: THEME.orange,
      label: 'Daily Note',
      onPress: () => setNotesVisible(true),
      active: hasNote,
      badge: hasNote ? '✓' : undefined,
      badgeColor: THEME.orange,
    },
    {
      id: 'water',
      icon: 'water-outline',
      color: THEME.cyan,
      label: 'Water Intake',
      onPress: () => setWaterVisible(true),
      badge: waterGlasses > 0 ? waterGlasses : undefined,
      badgeColor: THEME.neon,
    },
  ], [hasNote, waterGlasses]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 600));
    setRefreshing(false);
  }, []);

  const calsRemaining = Math.max(0, targetCals - loggedCals);
  const proRemaining = Math.max(0, targetPro - loggedPro);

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

        {/* Live Daily Calorie & Protein Tracker Card */}
        <View style={styles.trackerCard}>
          <View style={styles.trackerHeader}>
            <Text style={styles.trackerTitle}>Daily Nutrition Tracker</Text>
            {userProfile && (
              <Text style={styles.trackerGoalChip}>
                {userProfile.goalTitle || userProfile.goal?.toUpperCase()}
              </Text>
            )}
          </View>

          {/* Calorie Row */}
          <View style={styles.macroTrackerRow}>
            <View style={styles.macroLabelRow}>
              <Text style={styles.macroName}>🔥 Calories</Text>
              <Text style={styles.macroValues}>
                <Text style={{ color: THEME.orange, fontWeight: '700' }}>{loggedCals}</Text> / {targetCals} kcal
                <Text style={styles.remainingText}> ({calsRemaining > 0 ? `${calsRemaining} left` : 'Target met!'})</Text>
              </Text>
            </View>
            <View style={styles.macroTrack}>
              <Animated.View
                style={[
                  styles.macroFill,
                  {
                    backgroundColor: THEME.orange,
                    width: animCal.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                  },
                ]}
              />
            </View>
          </View>

          {/* Protein Row */}
          <View style={[styles.macroTrackerRow, { marginTop: 12 }]}>
            <View style={styles.macroLabelRow}>
              <Text style={styles.macroName}>🥩 Protein</Text>
              <Text style={styles.macroValues}>
                <Text style={{ color: THEME.cyan, fontWeight: '700' }}>{loggedPro}</Text> / {targetPro} g
                <Text style={styles.remainingText}> ({proRemaining > 0 ? `${proRemaining}g left` : 'Target met!'})</Text>
              </Text>
            </View>
            <View style={styles.macroTrack}>
              <Animated.View
                style={[
                  styles.macroFill,
                  {
                    backgroundColor: THEME.cyan,
                    width: animPro.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                  },
                ]}
              />
            </View>
          </View>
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

        <View style={{ height: 90 }} />
      </ScrollView>

      <WaterTracker
        visible={waterVisible}
        onClose={() => setWaterVisible(false)}
        hideFab
      />
      <DailyNotes
        visible={notesVisible}
        onClose={() => setNotesVisible(false)}
        hideFab
      />

      <SpeedDialFab actions={fabActions} />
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
      >
        {value} <Text style={targetStyles.unitText}>{unit}</Text>
      </Text>
      <Text style={targetStyles.label}>{label}</Text>
    </View>
  );
}

const targetStyles = StyleSheet.create({
  box: {
    flex: 1,
    backgroundColor: THEME.card,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
    borderTopWidth: 3,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  valueUnit: {
    fontSize: FONTS.sm,
    fontWeight: 'bold',
  },
  unitText: {
    fontSize: 10,
    fontWeight: 'normal',
    color: THEME.textSecondary,
  },
  label: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.md },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerLeft: {},
  title: { color: THEME.text, fontSize: FONTS.xl, fontWeight: 'bold' },
  subtitle: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  pctBadge: {
    backgroundColor: THEME.neon + '22',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.neon,
  },
  pctText: { color: THEME.neon, fontSize: FONTS.sm, fontWeight: 'bold' },
  progressTrack: { height: 6, backgroundColor: THEME.border, borderRadius: 3, marginBottom: SPACING.md },
  progressFill: { height: '100%', backgroundColor: THEME.neon, borderRadius: 3 },
  trackerCard: {
    backgroundColor: THEME.card,
    borderRadius: 14,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  trackerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  trackerTitle: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  trackerGoalChip: {
    backgroundColor: THEME.neon + '18',
    color: THEME.neon,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.neon + '44',
  },
  macroTrackerRow: {},
  macroLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  macroName: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  macroValues: {
    color: THEME.text,
    fontSize: FONTS.xs,
  },
  remainingText: {
    color: THEME.textMuted,
    fontSize: 10,
  },
  macroTrack: {
    height: 8,
    backgroundColor: THEME.panel,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  macroFill: {
    height: '100%',
    borderRadius: 3,
  },
  targetsGrid: { flexDirection: 'row', gap: 6, marginBottom: SPACING.md },
  waterBar: {
    backgroundColor: THEME.card,
    borderRadius: 10,
    padding: 12,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  waterLabel: { color: THEME.text, fontSize: FONTS.sm, marginBottom: 8 },
  waterTrack: { height: 6, backgroundColor: THEME.border, borderRadius: 3 },
  waterFill: { height: '100%', backgroundColor: '#4fc3f7', borderRadius: 3 },
});
