import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import { DIET_PREFERENCES } from '../../utils/planGenerator';

export default function StepNutrition({
  dietPreference,
  setDietPreference,
  activeGoalConfig,
  computedTargets,
}) {
  function triggerHaptic() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  const trainingCals = computedTargets?.trainingCalories || 2200;

  return (
    <View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Dietary Style & Macros</Text>
        <Text style={styles.cardSub}>
          Meal suggestions and protein targets adapt to your nutritional choices.
        </Text>

        <View style={styles.dietList}>
          {DIET_PREFERENCES.map(dp => {
            const isSelected = dietPreference === dp.id;
            return (
              <TouchableOpacity
                key={dp.id}
                style={[
                  styles.dietItem,
                  isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '15' },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setDietPreference(dp.id);
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.dietTitle, isSelected && { color: activeGoalConfig.color }]}>
                    {dp.label}
                  </Text>
                  <Text style={styles.dietDesc}>{dp.desc}</Text>
                </View>
                {isSelected && (
                  <Ionicons name="checkmark-circle" size={20} color={activeGoalConfig.color} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Daily Caloric & Macro Breakdown Card */}
      <View style={[styles.card, { borderColor: activeGoalConfig.color + '66' }]}>
        <Text style={styles.cardTitle}>Target Macro Distribution</Text>
        <Text style={styles.cardSub}>Calibrated for your {activeGoalConfig.title.toLowerCase()} plan:</Text>

        <View style={styles.macroCardGrid}>
          <View style={[styles.macroBox, { borderColor: THEME.orange + '44' }]}>
            <Text style={[styles.macroVal, { color: THEME.orange }]}>
              {computedTargets.proteinGrams}g
            </Text>
            <Text style={styles.macroLabel}>Protein</Text>
            <Text style={styles.macroSub}>
              {Math.round((computedTargets.proteinGrams * 4 / trainingCals) * 100)}% kcal
            </Text>
          </View>

          <View style={[styles.macroBox, { borderColor: THEME.cyan + '44' }]}>
            <Text style={[styles.macroVal, { color: THEME.cyan }]}>
              {computedTargets.carbGrams}g
            </Text>
            <Text style={styles.macroLabel}>Carbs</Text>
            <Text style={styles.macroSub}>
              {Math.round((computedTargets.carbGrams * 4 / trainingCals) * 100)}% kcal
            </Text>
          </View>

          <View style={[styles.macroBox, { borderColor: THEME.neon + '44' }]}>
            <Text style={[styles.macroVal, { color: THEME.neon }]}>
              {computedTargets.fatGrams}g
            </Text>
            <Text style={styles.macroLabel}>Fats</Text>
            <Text style={styles.macroSub}>
              {Math.round((computedTargets.fatGrams * 9 / trainingCals) * 100)}% kcal
            </Text>
          </View>
        </View>

        <View style={styles.caloriesBanner}>
          <View>
            <Text style={styles.calBannerLabel}>Training Day Intake</Text>
            <Text style={[styles.calBannerVal, { color: activeGoalConfig.color }]}>
              {computedTargets.trainingCalories} kcal
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.calBannerLabel}>Rest Day Intake</Text>
            <Text style={styles.calBannerRestVal}>
              {computedTargets.restCalories} kcal
            </Text>
          </View>
        </View>

        <View style={styles.waterBanner}>
          <Ionicons name="water-outline" size={18} color={THEME.cyan} />
          <Text style={styles.waterBannerText}>
            Recommended Hydration: <Text style={{ color: THEME.cyan, fontWeight: 'bold' }}>{computedTargets.waterLiters}L</Text> ({computedTargets.waterGlasses} glasses daily)
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
    ...SHADOWS.sm,
  },
  cardTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  dietList: {
    gap: SPACING.sm,
  },
  dietItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  dietTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    marginBottom: 2,
  },
  dietDesc: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  macroCardGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  macroBox: {
    flex: 1,
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    alignItems: 'center',
    borderWidth: 1,
  },
  macroVal: {
    fontSize: FONTS.lg,
    fontWeight: '800',
  },
  macroLabel: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: '700',
    marginTop: 2,
  },
  macroSub: {
    color: THEME.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  caloriesBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  calBannerLabel: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '600',
    marginBottom: 2,
  },
  calBannerVal: {
    fontSize: FONTS.lg,
    fontWeight: '800',
  },
  calBannerRestVal: {
    color: THEME.textSecondary,
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  waterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.cyan + '12',
    borderRadius: RADII.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.cyan + '33',
  },
  waterBannerText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    flex: 1,
  },
});
