import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Animated, RefreshControl,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import DayNavigator from '../components/DayNavigator';
import MealItem from '../components/MealItem';
import WaterTracker from '../components/WaterTracker';
import DailyNotes from '../components/DailyNotes';
import SpeedDialFab from '../components/SpeedDialFab';

export default function DietScreen() {
  const {
    currentDay, mealCompletions, waterGlasses, waterTarget,
    getEffectiveDiet, dailyNote, userProfile, customPlan,
    reloadDayData,
  } = useApp();

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [waterVisible, setWaterVisible] = useState(false);
  const [notesVisible, setNotesVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const dietPlan = useMemo(() => getEffectiveDiet(currentDay), [currentDay, getEffectiveDiet]);

  // Count completed meal items
  const mealsList = dietPlan?.meals || [];
  const totalItems = mealsList.reduce((sum, meal) => sum + (meal.items?.length || 0), 0);
  const completedItems = mealsList.reduce((sum, meal) => {
    return sum + (meal.items || []).filter((_, i) => mealCompletions[`${meal.id}-${i}`]?.completed === 1).length;
  }, 0);
  const pct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const animWidth = useRef(new Animated.Value(pct)).current;
  useEffect(() => {
    Animated.timing(animWidth, { toValue: pct, duration: 400, useNativeDriver: false }).start();
  }, [pct]);

  const targets = dietPlan?.targets || {};

  // Calorie & Macronutrient Totals Tracking
  const {
    loggedCals, targetCals,
    loggedPro, targetPro,
    loggedCarbs, targetCarbs,
    loggedFats, targetFats,
  } = useMemo(() => {
    let lCal = 0;
    let lPro = 0;
    let lCarb = 0;
    let lFat = 0;
    let tCal = 0;
    let tPro = 0;
    let tCarb = customPlan?.targets?.carbGrams || 0;
    let tFat = customPlan?.targets?.fatGrams || 0;

    (dietPlan?.meals || []).forEach((meal) => {
      let mealCals = 0;
      let mealPro = 0;
      let mealCarbs = 0;
      let mealFats = 0;

      meal.items.forEach((item, i) => {
        const isObj = typeof item === 'object' && item !== null;
        const c = isObj
          ? (item.calories || 0)
          : Math.round(((targets.calories?.min || 1800) / (dietPlan.meals.length * Math.max(1, meal.items.length))));
        const p = isObj
          ? (item.protein || 0)
          : Math.round(((targets.protein?.min || 120) / (dietPlan.meals.length * Math.max(1, meal.items.length))));
        const cb = isObj
          ? (item.carbs || 0)
          : Math.round((c * 0.45) / 4);
        const f = isObj
          ? (item.fats || 0)
          : Math.round((c * 0.25) / 9);

        mealCals += c;
        mealPro += p;
        mealCarbs += cb;
        mealFats += f;

        if (mealCompletions[`${meal.id}-${i}`]?.completed === 1) {
          lCal += c;
          lPro += p;
          lCarb += cb;
          lFat += f;
        }
      });

      tCal += meal.suggestedCalories || mealCals;
      tPro += meal.suggestedProtein || mealPro;
      if (!customPlan?.targets?.carbGrams) tCarb += mealCarbs;
      if (!customPlan?.targets?.fatGrams) tFat += mealFats;
    });

    return {
      loggedCals: lCal,
      targetCals: tCal || targets.calories?.max || 2200,
      loggedPro: lPro,
      targetPro: tPro || targets.protein?.max || 140,
      loggedCarbs: lCarb,
      targetCarbs: tCarb || Math.round((tCal * 0.45) / 4) || 200,
      loggedFats: lFat,
      targetFats: tFat || Math.round((tCal * 0.25) / 9) || 60,
    };
  }, [dietPlan, mealCompletions, targets, customPlan]);

  const calPct = targetCals > 0 ? Math.min(100, Math.round((loggedCals / targetCals) * 100)) : 0;
  const proPct = targetPro > 0 ? Math.min(100, Math.round((loggedPro / targetPro) * 100)) : 0;
  const carbPct = targetCarbs > 0 ? Math.min(100, Math.round((loggedCarbs / targetCarbs) * 100)) : 0;
  const fatPct = targetFats > 0 ? Math.min(100, Math.round((loggedFats / targetFats) * 100)) : 0;

  const animCal = useRef(new Animated.Value(calPct)).current;
  const animPro = useRef(new Animated.Value(proPct)).current;
  const animCarb = useRef(new Animated.Value(carbPct)).current;
  const animFat = useRef(new Animated.Value(fatPct)).current;

  useEffect(() => {
    Animated.timing(animCal, { toValue: calPct, duration: 400, useNativeDriver: false }).start();
  }, [calPct]);

  useEffect(() => {
    Animated.timing(animPro, { toValue: proPct, duration: 400, useNativeDriver: false }).start();
  }, [proPct]);

  useEffect(() => {
    Animated.timing(animCarb, { toValue: carbPct, duration: 400, useNativeDriver: false }).start();
  }, [carbPct]);

  useEffect(() => {
    Animated.timing(animFat, { toValue: fatPct, duration: 400, useNativeDriver: false }).start();
  }, [fatPct]);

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
    try {
      if (reloadDayData) await reloadDayData();
    } catch (e) {
      console.warn('DietScreen refresh error:', e);
    } finally {
      setRefreshing(false);
    }
  }, [reloadDayData]);

  const calsRemaining = Math.max(0, targetCals - loggedCals);
  const proRemaining = Math.max(0, targetPro - loggedPro);
  const carbsRemaining = Math.max(0, targetCarbs - loggedCarbs);
  const fatsRemaining = Math.max(0, targetFats - loggedFats);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <DayNavigator />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isTablet && styles.scrollTablet]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.neon} colors={[THEME.neon]} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.title}>{dietPlan.label}</Text>
            <Text style={styles.subtitle}>{completedItems}/{totalItems} meals completed</Text>
          </View>
          <View style={styles.pctBadge}>
            <Text style={styles.pctText}>{pct}%</Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: animWidth.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]} />
        </View>

        {/* ── Live Nutrition & Macro Tracking Dashboard ────────────── */}
        <View style={styles.trackerCard}>
          <View style={styles.trackerHeader}>
            <Text style={styles.trackerTitle}>Daily Nutrition & Macros</Text>
            {userProfile && (
              <Text style={styles.trackerGoalChip}>
                {userProfile.goalTitle || userProfile.goal?.toUpperCase()}
              </Text>
            )}
          </View>

          {/* Calories Progress */}
          <View style={styles.macroTrackerRow}>
            <View style={styles.macroLabelRow}>
              <Text style={styles.macroName}>🔥 Calories</Text>
              <Text style={styles.macroValues}>
                <Text style={{ color: THEME.orange, fontWeight: '700' }}>{loggedCals}</Text> / {targetCals} kcal
                <Text style={styles.remainingText}> ({calsRemaining > 0 ? `${calsRemaining} left` : 'Goal met!'})</Text>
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

          {/* Protein Progress */}
          <View style={[styles.macroTrackerRow, { marginTop: 10 }]}>
            <View style={styles.macroLabelRow}>
              <Text style={styles.macroName}>🥩 Protein</Text>
              <Text style={styles.macroValues}>
                <Text style={{ color: THEME.cyan, fontWeight: '700' }}>{loggedPro}g</Text> / {targetPro}g
                <Text style={styles.remainingText}> ({proRemaining > 0 ? `${proRemaining}g left` : 'Goal met!'})</Text>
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

          {/* Carbs & Fats Dual Grid */}
          <View style={styles.dualMacroGrid}>
            {/* Carbs */}
            <View style={{ flex: 1 }}>
              <View style={styles.macroLabelRow}>
                <Text style={styles.macroName}>🌾 Carbs</Text>
                <Text style={styles.macroValues}>
                  <Text style={{ color: '#ffcc00', fontWeight: '700' }}>{loggedCarbs}g</Text> / {targetCarbs}g
                </Text>
              </View>
              <View style={styles.macroTrack}>
                <Animated.View
                  style={[
                    styles.macroFill,
                    {
                      backgroundColor: '#ffcc00',
                      width: animCarb.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.subRemainText}>{carbsRemaining > 0 ? `${carbsRemaining}g left` : 'Target reached'}</Text>
            </View>

            {/* Fats */}
            <View style={{ flex: 1 }}>
              <View style={styles.macroLabelRow}>
                <Text style={styles.macroName}>🥑 Fats</Text>
                <Text style={styles.macroValues}>
                  <Text style={{ color: THEME.neon, fontWeight: '700' }}>{loggedFats}g</Text> / {targetFats}g
                </Text>
              </View>
              <View style={styles.macroTrack}>
                <Animated.View
                  style={[
                    styles.macroFill,
                    {
                      backgroundColor: THEME.neon,
                      width: animFat.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.subRemainText}>{fatsRemaining > 0 ? `${fatsRemaining}g left` : 'Target reached'}</Text>
            </View>
          </View>
        </View>

        {/* Targets Summary Grid */}
        <View style={styles.targetsGrid}>
          <TargetBox label="Calories" value={`${targets.calories?.min || 1800}-${targets.calories?.max || 2200}`} unit="kcal" color={THEME.orange} />
          <TargetBox label="Protein" value={`${targets.protein?.min || 120}-${targets.protein?.max || 160}`} unit="g" color={THEME.cyan} />
          <TargetBox label="Carbs" value={`${targetCarbs}`} unit="g" color="#ffcc00" />
          <TargetBox label="Fats" value={`${targetFats}`} unit="g" color={THEME.neon} />
        </View>

        {/* Hydration quick status */}
        <View style={styles.waterBar}>
          <View style={styles.waterHeader}>
            <Text style={styles.waterLabel}>💧 Daily Hydration: {waterGlasses}/{waterTarget} glasses</Text>
            <Text style={styles.waterVol}>~{(waterGlasses * 0.25).toFixed(1)} / {(waterTarget * 0.25).toFixed(1)} L</Text>
          </View>
          <View style={styles.waterTrack}>
            <View style={[styles.waterFill, { width: `${Math.min((waterGlasses / waterTarget) * 100, 100)}%` }]} />
          </View>
        </View>

        {/* Meal Cards */}
        {(dietPlan?.meals || []).map(meal => (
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
    borderRadius: RADII.sm,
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
  scrollTablet: { maxWidth: 720, alignSelf: 'center', width: '100%' },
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
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
    ...SHADOWS.md,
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
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: THEME.neon + '44',
  },
  macroTrackerRow: {},
  dualMacroGrid: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: 10,
  },
  macroLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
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
  subRemainText: {
    color: THEME.textMuted,
    fontSize: 10,
    marginTop: 2,
    textAlign: 'right',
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
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  waterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  waterLabel: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '500' },
  waterVol: { color: THEME.cyan, fontSize: FONTS.xs, fontWeight: 'bold' },
  waterTrack: { height: 6, backgroundColor: THEME.border, borderRadius: 3 },
  waterFill: { height: '100%', backgroundColor: '#4fc3f7', borderRadius: 3 },
});
