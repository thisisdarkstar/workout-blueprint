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
import { Ionicons } from '@expo/vector-icons';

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
        {/* Modern Nutrition Hero Card */}
        <View style={styles.nutritionCard}>
          <View style={styles.nutritionHeader}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={styles.nutritionTitle}>{dietPlan.label}</Text>
              <Text style={styles.nutritionSub}>
                {completedItems} of {totalItems} meals completed ({pct}%)
              </Text>
            </View>
            {userProfile && (
              <View style={styles.goalPill}>
                <Text style={styles.goalPillText}>
                  {userProfile.goalTitle || userProfile.goal?.toUpperCase()}
                </Text>
              </View>
            )}
          </View>

          {/* Calories Section */}
          <View style={styles.calorieSection}>
            <View style={styles.calorieRow}>
              <View style={styles.calorieLeft}>
                <Ionicons name="flame" size={15} color={THEME.orange} />
                <Text style={styles.calorieVal}>
                  <Text style={{ color: THEME.orange, fontWeight: '800' }}>{loggedCals}</Text> / {targetCals} kcal
                </Text>
              </View>
              <View style={styles.calorieRemainingPill}>
                <Text style={styles.calorieRemainingText}>
                  {calsRemaining > 0 ? `${calsRemaining} kcal left` : 'Goal met! 🔥'}
                </Text>
              </View>
            </View>

            <View style={styles.calorieTrack}>
              <Animated.View
                style={[
                  styles.calorieFill,
                  {
                    backgroundColor: THEME.orange,
                    width: animCal.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                  },
                ]}
              />
            </View>
          </View>

          {/* 3 Macro Columns */}
          <View style={styles.macroPillsRow}>
            {/* Protein */}
            <View style={styles.macroPillCard}>
              <View style={styles.macroPillHeader}>
                <Text style={styles.macroPillName}>Protein</Text>
                <Text style={[styles.macroPillVal, { color: THEME.neon }]}>{loggedPro}/{targetPro}g</Text>
              </View>
              <View style={styles.macroPillTrack}>
                <Animated.View
                  style={[
                    styles.macroPillFill,
                    {
                      backgroundColor: THEME.neon,
                      width: animPro.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
            </View>

            {/* Carbs */}
            <View style={styles.macroPillCard}>
              <View style={styles.macroPillHeader}>
                <Text style={styles.macroPillName}>Carbs</Text>
                <Text style={[styles.macroPillVal, { color: THEME.orange }]}>{loggedCarbs}/{targetCarbs}g</Text>
              </View>
              <View style={styles.macroPillTrack}>
                <Animated.View
                  style={[
                    styles.macroPillFill,
                    {
                      backgroundColor: THEME.orange,
                      width: animCarb.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
            </View>

            {/* Fats */}
            <View style={styles.macroPillCard}>
              <View style={styles.macroPillHeader}>
                <Text style={styles.macroPillName}>Fats</Text>
                <Text style={[styles.macroPillVal, { color: THEME.emerald }]}>{loggedFats}/{targetFats}g</Text>
              </View>
              <View style={styles.macroPillTrack}>
                <Animated.View
                  style={[
                    styles.macroPillFill,
                    {
                      backgroundColor: THEME.emerald,
                      width: animFat.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          {/* Hydration Bar */}
          <View style={styles.waterRow}>
            <View style={styles.waterRowLeft}>
              <Ionicons name="water" size={13} color={THEME.cyan} />
              <Text style={styles.waterRowLabel}>
                {waterGlasses}/{waterTarget} glasses (~{(waterGlasses * 0.25).toFixed(1)}L)
              </Text>
            </View>
            <View style={styles.waterSmallTrack}>
              <View style={[styles.waterSmallFill, { width: `${Math.min((waterGlasses / waterTarget) * 100, 100)}%` }]} />
            </View>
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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.md, paddingBottom: 110 },
  scrollTablet: { maxWidth: 720, alignSelf: 'center', width: '100%' },

  nutritionCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
  },
  nutritionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  nutritionTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  nutritionSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
  goalPill: {
    backgroundColor: THEME.neon + '16',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: THEME.neon + '44',
  },
  goalPillText: {
    color: THEME.neon,
    fontSize: 11,
    fontWeight: '700',
  },
  calorieSection: {
    marginTop: 6,
    paddingVertical: 6,
  },
  calorieRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  calorieLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  calorieVal: {
    color: THEME.text,
    fontSize: FONTS.sm,
  },
  calorieRemainingPill: {
    backgroundColor: THEME.orange + '14',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  calorieRemainingText: {
    color: THEME.orange,
    fontSize: 11,
    fontWeight: '700',
  },
  calorieTrack: {
    height: 6,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  calorieFill: {
    height: '100%',
    borderRadius: 3,
  },
  macroPillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  macroPillCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: RADII.md,
    padding: 10,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  macroPillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  macroPillName: {
    color: THEME.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  macroPillVal: {
    fontSize: 11,
    fontWeight: '700',
  },
  macroPillTrack: {
    height: 4,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 2,
    overflow: 'hidden',
  },
  macroPillFill: {
    height: '100%',
    borderRadius: 2,
  },
  waterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.borderSubtle,
  },
  waterRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  waterRowLabel: {
    color: THEME.textSecondary,
    fontSize: 11,
    fontWeight: '500',
  },
  waterSmallTrack: {
    width: 70,
    height: 5,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  waterSmallFill: {
    height: '100%',
    backgroundColor: THEME.cyan,
    borderRadius: 3,
  },
});
