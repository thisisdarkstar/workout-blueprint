import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Animated, RefreshControl,
  TouchableOpacity, Modal, useWindowDimensions,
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
import * as Haptics from 'expo-haptics';

export default function DietScreen() {
  const {
    currentWeek, currentDay, mealCompletions, waterGlasses, waterTarget,
    getEffectiveDiet, dailyNote, userProfile, customPlan,
    reloadDayData,
  } = useApp();

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [waterVisible, setWaterVisible] = useState(false);
  const [notesVisible, setNotesVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [periodizationModalVisible, setPeriodizationModalVisible] = useState(false);

  const dietPlan = useMemo(() => getEffectiveDiet(currentDay, currentWeek), [currentDay, currentWeek, getEffectiveDiet]);
  const periodization = dietPlan?.periodization || {
    isMaintenance: false,
    cycleWeek: 1,
    phaseName: 'Deficit Week 1 of 2',
    shortTag: 'Deficit Wk 1/2',
    tagColor: THEME.orange,
    objective: 'Targeted Fat Loss: Caloric deficit active while hitting high protein.',
  };

  const isMaintenance = periodization.isMaintenance;

  // Count completed meal items
  const mealsList = dietPlan?.meals || [];
  const totalItems = mealsList.reduce((sum, meal) => sum + (meal.items?.length || 0), 0);
  const completedItems = mealsList.reduce((sum, meal) => {
    return sum + (meal.items || []).filter((_, i) => mealCompletions[`${meal.id}-${i}`]?.completed === 1).length;
  }, 0);
  const pct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const targets = dietPlan?.targets || {};
  const activeTargets = dietPlan?.activeTargets || {
    calories: 1500,
    protein: 93,
    carbs: 184.4,
    fats: 43.4,
    fiber: 21,
  };

  // Calorie & Macronutrient Totals Tracking
  const {
    loggedCals, targetCals,
    loggedPro, targetPro,
    loggedCarbs, targetCarbs,
    loggedFats, targetFats,
    loggedFiber, targetFiber,
  } = useMemo(() => {
    let lCal = 0;
    let lPro = 0;
    let lCarb = 0;
    let lFat = 0;
    let lFib = 0;

    const tCal = activeTargets.calories || 1500;
    const tPro = activeTargets.protein || 93;
    const tCarb = activeTargets.carbs || 184.4;
    const tFat = activeTargets.fats || 43.4;
    const tFib = activeTargets.fiber || 21;

    (dietPlan?.meals || []).forEach((meal) => {
      (meal.items || []).forEach((item, i) => {
        const isObj = typeof item === 'object' && item !== null;
        const c = isObj ? (item.calories || 0) : 0;
        const p = isObj ? (item.protein || 0) : 0;
        const cb = isObj ? (item.carbs || Math.round((c * 0.45) / 4)) : 0;
        const f = isObj ? (item.fats || Math.round((c * 0.25) / 9)) : 0;
        const fb = isObj ? (item.fiber || Math.round((c / 1000) * 14 * 10) / 10) : 0;

        if (mealCompletions[`${meal.id}-${i}`]?.completed === 1) {
          lCal += c;
          lPro += p;
          lCarb += cb;
          lFat += f;
          lFib += fb;
        }
      });
    });

    return {
      loggedCals: lCal,
      targetCals: tCal,
      loggedPro: Math.round(lPro * 10) / 10,
      targetPro: tPro,
      loggedCarbs: Math.round(lCarb * 10) / 10,
      targetCarbs: tCarb,
      loggedFats: Math.round(lFat * 10) / 10,
      targetFats: tFat,
      loggedFiber: Math.round(lFib * 10) / 10,
      targetFiber: tFib,
    };
  }, [dietPlan, mealCompletions, activeTargets]);

  const calPct = targetCals > 0 ? Math.min(100, Math.round((loggedCals / targetCals) * 100)) : 0;
  const proPct = targetPro > 0 ? Math.min(100, Math.round((loggedPro / targetPro) * 100)) : 0;
  const carbPct = targetCarbs > 0 ? Math.min(100, Math.round((loggedCarbs / targetCarbs) * 100)) : 0;
  const fatPct = targetFats > 0 ? Math.min(100, Math.round((loggedFats / targetFats) * 100)) : 0;
  const fibPct = targetFiber > 0 ? Math.min(100, Math.round((loggedFiber / targetFiber) * 100)) : 0;

  const animCal = useRef(new Animated.Value(calPct)).current;
  const animPro = useRef(new Animated.Value(proPct)).current;
  const animCarb = useRef(new Animated.Value(carbPct)).current;
  const animFat = useRef(new Animated.Value(fatPct)).current;
  const animFib = useRef(new Animated.Value(fibPct)).current;

  useEffect(() => {
    Animated.timing(animCal, { toValue: calPct, duration: 350, useNativeDriver: false }).start();
  }, [calPct]);

  useEffect(() => {
    Animated.timing(animPro, { toValue: proPct, duration: 350, useNativeDriver: false }).start();
  }, [proPct]);

  useEffect(() => {
    Animated.timing(animCarb, { toValue: carbPct, duration: 350, useNativeDriver: false }).start();
  }, [carbPct]);

  useEffect(() => {
    Animated.timing(animFat, { toValue: fatPct, duration: 350, useNativeDriver: false }).start();
  }, [fatPct]);

  useEffect(() => {
    Animated.timing(animFib, { toValue: fibPct, duration: 350, useNativeDriver: false }).start();
  }, [fibPct]);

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
      color: THEME.primary,
      label: 'Water Intake',
      onPress: () => setWaterVisible(true),
      badge: waterGlasses > 0 ? waterGlasses : undefined,
      badgeColor: THEME.primary,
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <DayNavigator />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, isTablet && styles.scrollTablet]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={THEME.primary} colors={[THEME.primary]} />}
      >
        {/* Modern 2:1 Periodization Phase Banner */}
        <TouchableOpacity
          style={[
            styles.periodizationBanner,
            { backgroundColor: isMaintenance ? THEME.maintenance + '14' : THEME.deficit + '14',
              borderColor: isMaintenance ? THEME.maintenance + '33' : THEME.deficit + '33' }
          ]}
          onPress={() => {
            Haptics.selectionAsync();
            setPeriodizationModalVisible(true);
          }}
          activeOpacity={0.8}
        >
          <View style={styles.periodizationLeft}>
            <View style={[styles.periodizationDot, { backgroundColor: isMaintenance ? THEME.maintenance : THEME.deficit }]} />
            <View style={{ flex: 1 }}>
                <Text style={styles.periodizationTitle} numberOfLines={1}>
                  <Text style={{ color: isMaintenance ? THEME.maintenance : THEME.deficit }}>
                    {isMaintenance ? '⚡ Maintenance Refeed' : `🔥 ${periodization.phaseName}`}
                  </Text>
                </Text>
                <Text style={styles.periodizationSub} numberOfLines={1}>
                  {activeTargets.calories || 1500} kcal · {periodization.objective || 'Active nutrition'}
                </Text>
            </View>
          </View>
          <Ionicons name="information-circle-outline" size={18} color={isMaintenance ? THEME.maintenance : THEME.deficit} />
        </TouchableOpacity>

        {/* Minimalist Nutrition Card */}
        <View style={styles.nutritionCard}>
          <View style={styles.cardTopRow}>
            <View>
              <Text style={styles.nutritionDayTitle}>{dietPlan.label}</Text>
              <Text style={styles.nutritionMealsProgress}>
                {completedItems} of {totalItems} items completed ({pct}%)
              </Text>
            </View>

            <View style={styles.calRemainingBox}>
              <Text style={styles.calRemainingVal}>
                {calsRemaining > 0 ? calsRemaining : '0'}
              </Text>
              <Text style={styles.calRemainingLabel}>
                {calsRemaining > 0 ? 'kcal remaining' : 'goal met 🔥'}
              </Text>
            </View>
          </View>

          {/* Slim Calorie Bar */}
          <View style={styles.calorieBarSection}>
            <View style={styles.calorieLabelsRow}>
              <Text style={styles.calorieLoggedText}>
                {loggedCals} <Text style={styles.calorieTargetText}>/ {targetCals} kcal</Text>
              </Text>
              <Text style={styles.calPctText}>{calPct}%</Text>
            </View>
            <View style={styles.calorieTrack}>
              <Animated.View
                style={[
                  styles.calorieFill,
                  {
                    backgroundColor: isMaintenance ? THEME.maintenance : THEME.orange,
                    width: animCal.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                  },
                ]}
              />
            </View>
          </View>

          {/* 4 Macro Columns: Protein, Carbs, Fats, Fiber */}
          <View style={styles.macroGrid}>
            {/* Protein */}
            <View style={styles.macroCard}>
              <View style={styles.macroCardHeader}>
                <Text style={styles.macroCardLabel}>Protein</Text>
                <Text style={[styles.macroCardVal, { color: THEME.primary }]}>{loggedPro}/{targetPro}g</Text>
              </View>
              <View style={styles.macroTrack}>
                <Animated.View
                  style={[
                    styles.macroFill,
                    {
                      backgroundColor: THEME.primary,
                      width: animPro.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.macroSubtext}>1.5g / kg</Text>
            </View>

            {/* Carbs */}
            <View style={styles.macroCard}>
              <View style={styles.macroCardHeader}>
                <Text style={styles.macroCardLabel}>Carbs</Text>
                <Text style={[styles.macroCardVal, { color: THEME.orange }]}>{loggedCarbs}/{Math.round(targetCarbs)}g</Text>
              </View>
              <View style={styles.macroTrack}>
                <Animated.View
                  style={[
                    styles.macroFill,
                    {
                      backgroundColor: THEME.orange,
                      width: animCarb.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.macroSubtext}>{isMaintenance ? 'Refeed +90g' : 'Clean fuel'}</Text>
            </View>

            {/* Fats */}
            <View style={styles.macroCard}>
              <View style={styles.macroCardHeader}>
                <Text style={styles.macroCardLabel}>Fats</Text>
                <Text style={[styles.macroCardVal, { color: THEME.emerald }]}>{loggedFats}/{targetFats}g</Text>
              </View>
              <View style={styles.macroTrack}>
                <Animated.View
                  style={[
                    styles.macroFill,
                    {
                      backgroundColor: THEME.emerald,
                      width: animFat.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.macroSubtext}>0.7g / kg</Text>
            </View>

            {/* Fiber */}
            <View style={styles.macroCard}>
              <View style={styles.macroCardHeader}>
                <Text style={styles.macroCardLabel}>Fiber</Text>
                <Text style={[styles.macroCardVal, { color: THEME.fiber }]}>{loggedFiber}/{targetFiber}g</Text>
              </View>
              <View style={styles.macroTrack}>
                <Animated.View
                  style={[
                    styles.macroFill,
                    {
                      backgroundColor: THEME.fiber,
                      width: animFib.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                    },
                  ]}
                />
              </View>
              <Text style={styles.macroSubtext}>14g/1000kcal</Text>
            </View>
          </View>

          {/* Hydration Quick Status */}
          <View style={styles.waterRow}>
            <View style={styles.waterRowLeft}>
              <Ionicons name="water-outline" size={14} color={THEME.primary} />
              <Text style={styles.waterRowLabel}>
                Hydration: <Text style={{ color: THEME.text, fontWeight: '700' }}>{waterGlasses}</Text> / {waterTarget} glasses (~{(waterGlasses * 0.25).toFixed(1)}L)
              </Text>
            </View>
            <TouchableOpacity onPress={() => setWaterVisible(true)} style={styles.waterQuickAdd}>
              <Ionicons name="add" size={14} color={THEME.primary} />
              <Text style={styles.waterQuickAddText}>Log</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Meal Cards */}
        {(dietPlan?.meals || []).map(meal => (
          <MealItem key={meal.id} meal={meal} />
        ))}

        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Periodization Details Modal */}
      <Modal
        visible={periodizationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPeriodizationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.periodModalContent}>
            <View style={styles.periodModalHeader}>
              <Text style={styles.periodModalTitle}>2:1 Diet Periodization</Text>
              <TouchableOpacity onPress={() => setPeriodizationModalVisible(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={20} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.periodModalBody}>
                Our science-backed nutrition framework alternates <Text style={{ color: THEME.orange, fontWeight: '700' }}>2 weeks in caloric deficit</Text> with <Text style={{ color: THEME.maintenance, fontWeight: '700' }}>1 week at maintenance</Text>.
              </Text>

              <View style={styles.periodComparisonCard}>
                <View style={styles.periodCol}>
                  <Text style={[styles.periodColHead, { color: THEME.orange }]}>2-Week Deficit</Text>
                  <Text style={styles.periodMetric}>{customPlan?.targets?.deficit?.calories || targetCals} kcal</Text>
                  <Text style={styles.periodSubMetric}>{customPlan?.targets?.deficit?.protein || targetPro}g Protein</Text>
                  <Text style={styles.periodSubMetric}>{customPlan?.targets?.deficit?.fats || targetFats}g Fat</Text>
                  <Text style={styles.periodSubMetric}>{customPlan?.targets?.deficit?.carbs || Math.round(targetCarbs)}g Carbs</Text>
                  <Text style={styles.periodSubMetric}>{customPlan?.targets?.deficit?.fiber || targetFiber}g Fiber</Text>
                  <Text style={styles.periodDesc}>Triggers steady fat oxidation while protecting lean muscle.</Text>
                </View>

                <View style={styles.periodDivider} />

                <View style={styles.periodCol}>
                  <Text style={[styles.periodColHead, { color: THEME.maintenance }]}>1-Week Refeed</Text>
                  <Text style={styles.periodMetric}>~{customPlan?.targets?.maintenance?.calories || Math.round((customPlan?.targets?.deficit?.calories || targetCals) + 420)} kcal</Text>
                  <Text style={styles.periodSubMetric}>{customPlan?.targets?.maintenance?.protein || targetPro}g Protein</Text>
                  <Text style={styles.periodSubMetric}>{customPlan?.targets?.maintenance?.fats || targetFats}g Fat</Text>
                  <Text style={styles.periodSubMetric}>{customPlan?.targets?.maintenance?.carbs || Math.round(targetCarbs + 95)}g Carbs</Text>
                  <Text style={styles.periodSubMetric}>{customPlan?.targets?.maintenance?.fiber || Math.round(targetFiber + 5)}g Fiber</Text>
                  <Text style={styles.periodDesc}>Restores glycogen & hormones to fuel Peak Overload lifts.</Text>
                </View>
              </View>

              <View style={styles.periodTipBox}>
                <Ionicons name="sparkles" size={16} color={THEME.primary} style={{ marginTop: 2 }} />
                <Text style={styles.periodTipText}>
                  Week 3 of every 3-week block aligns with the workout <Text style={{ fontWeight: '700', color: THEME.text }}>Peak Overload Wave</Text>, giving you full glycogen stores to train at peak intensity without burnout!
                </Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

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
  scrollContent: { padding: SPACING.md, paddingBottom: 130 },
  scrollTablet: { maxWidth: 720, alignSelf: 'center', width: '100%' },

  periodizationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    marginBottom: SPACING.sm,
  },
  periodizationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  periodizationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  periodizationTitle: {
    fontSize: FONTS.xs,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  periodizationSub: {
    color: THEME.textSecondary,
    fontSize: 11,
    marginTop: 1,
  },

  nutritionCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  nutritionDayTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '800',
    letterSpacing: 0.1,
  },
  nutritionMealsProgress: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
  calRemainingBox: {
    alignItems: 'flex-end',
  },
  calRemainingVal: {
    color: THEME.text,
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 24,
  },
  calRemainingLabel: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },

  calorieBarSection: {
    marginVertical: 8,
  },
  calorieLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  calorieLoggedText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  calorieTargetText: {
    color: THEME.textMuted,
    fontWeight: '500',
  },
  calPctText: {
    color: THEME.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  calorieTrack: {
    height: 5,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 2.5,
    overflow: 'hidden',
  },
  calorieFill: {
    height: '100%',
    borderRadius: 2.5,
  },

  macroGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  macroCard: {
    flex: 1,
    backgroundColor: THEME.surfaceSubtle,
    borderRadius: RADII.sm,
    padding: 8,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  macroCardHeader: {
    marginBottom: 6,
  },
  macroCardLabel: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  macroCardVal: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 1,
  },
  macroTrack: {
    height: 3,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 1.5,
    overflow: 'hidden',
  },
  macroFill: {
    height: '100%',
    borderRadius: 1.5,
  },
  macroSubtext: {
    color: THEME.textMuted,
    fontSize: 9,
    marginTop: 4,
    fontWeight: '500',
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
    gap: 6,
  },
  waterRowLabel: {
    color: THEME.textSecondary,
    fontSize: 11,
  },
  waterQuickAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    backgroundColor: THEME.primary + '14',
  },
  waterQuickAddText: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '700',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  periodModalContent: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.lg,
  },
  periodModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  periodModalTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '800',
  },
  periodModalBody: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    lineHeight: 20,
    marginBottom: 14,
  },
  periodComparisonCard: {
    flexDirection: 'row',
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: 12,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    marginBottom: 14,
  },
  periodCol: {
    flex: 1,
  },
  periodDivider: {
    width: 1,
    backgroundColor: THEME.cardBorder,
    marginHorizontal: 10,
  },
  periodColHead: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  periodMetric: {
    color: THEME.text,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  periodSubMetric: {
    color: THEME.textSecondary,
    fontSize: 11,
    marginBottom: 2,
  },
  periodDesc: {
    color: THEME.textMuted,
    fontSize: 10,
    marginTop: 6,
    lineHeight: 14,
  },
  periodTipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: THEME.primary + '10',
    borderRadius: RADII.md,
    padding: 12,
    borderWidth: 1,
    borderColor: THEME.primary + '25',
  },
  periodTipText: {
    color: THEME.textSecondary,
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
});
