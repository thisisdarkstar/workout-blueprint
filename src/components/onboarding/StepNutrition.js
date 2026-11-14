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

  const trainingCals = computedTargets?.trainingCalories || 1500;
  const fiberGrams = computedTargets?.fiberGrams || 21;
  const maintenanceCals = computedTargets?.maintenance?.calories || 1920;

  return (
    <View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Dietary Style & Preference</Text>
        <Text style={styles.cardSub}>
          Meal suggestions calibrate to your nutritional preferences.
        </Text>

        <View style={styles.dietList}>
          {DIET_PREFERENCES.map(dp => {
            const isSelected = dietPreference === dp.id;
            return (
              <TouchableOpacity
                key={dp.id}
                style={[
                  styles.dietItem,
                  isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '14' },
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
                  <Ionicons name="checkmark-circle" size={18} color={activeGoalConfig.color} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 2:1 Periodization Protocol Highlight */}
      <View style={[styles.card, { borderColor: THEME.primary + '44' }]}>
        <View style={styles.protocolHeader}>
          <View style={styles.protocolBadge}>
            <Text style={styles.protocolBadgeText}>RECOMMENDED</Text>
          </View>
          <Text style={styles.protocolTitle}>2:1 Diet Periodization</Text>
        </View>
        <Text style={styles.cardSub}>
          2 weeks on fat loss deficit (1500 kcal) followed by 1 week at maintenance (1920 kcal) to preserve metabolic rate, hormones, and athletic energy.
        </Text>

        {/* 4 Macro Grid */}
        <View style={styles.macroCardGrid}>
          <View style={[styles.macroBox, { borderColor: THEME.primary + '44' }]}>
            <Text style={[styles.macroVal, { color: THEME.primary }]}>
              {computedTargets.proteinGrams}g
            </Text>
            <Text style={styles.macroLabel}>Protein</Text>
            <Text style={styles.macroSub}>1.5g / kg</Text>
          </View>

          <View style={[styles.macroBox, { borderColor: THEME.orange + '44' }]}>
            <Text style={[styles.macroVal, { color: THEME.orange }]}>
              {Math.round(computedTargets.carbGrams)}g
            </Text>
            <Text style={styles.macroLabel}>Carbs</Text>
            <Text style={styles.macroSub}>Energy fuel</Text>
          </View>

          <View style={[styles.macroBox, { borderColor: THEME.emerald + '44' }]}>
            <Text style={[styles.macroVal, { color: THEME.emerald }]}>
              {computedTargets.fatGrams}g
            </Text>
            <Text style={styles.macroLabel}>Fats</Text>
            <Text style={styles.macroSub}>0.7g / kg</Text>
          </View>

          <View style={[styles.macroBox, { borderColor: THEME.fiber + '44' }]}>
            <Text style={[styles.macroVal, { color: THEME.fiber }]}>
              {fiberGrams}g
            </Text>
            <Text style={styles.macroLabel}>Fiber</Text>
            <Text style={styles.macroSub}>14g/1k kcal</Text>
          </View>
        </View>

        <View style={styles.caloriesBanner}>
          <View>
            <Text style={styles.calBannerLabel}>Deficit Weeks (1 & 2)</Text>
            <Text style={[styles.calBannerVal, { color: THEME.orange }]}>
              {trainingCals} kcal
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.calBannerLabel}>Maintenance Week (3)</Text>
            <Text style={[styles.calBannerVal, { color: THEME.maintenance }]}>
              {maintenanceCals} kcal
            </Text>
          </View>
        </View>

        <View style={styles.waterBanner}>
          <Ionicons name="water-outline" size={16} color={THEME.primary} />
          <Text style={styles.waterBannerText}>
            Target Hydration: <Text style={{ color: THEME.primary, fontWeight: '700' }}>{computedTargets.waterLiters}L</Text> ({computedTargets.waterGlasses} glasses daily)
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
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
  },
  cardTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    marginBottom: 4,
  },
  cardSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    lineHeight: 18,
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
    padding: 12,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  dietTitle: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
    marginBottom: 2,
  },
  dietDesc: {
    color: THEME.textSecondary,
    fontSize: 11,
  },

  protocolHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  protocolBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADII.xs,
    backgroundColor: THEME.primary + '18',
  },
  protocolBadgeText: {
    color: THEME.primary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  protocolTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
  },

  macroCardGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  macroBox: {
    flex: 1,
    backgroundColor: THEME.surfaceSubtle,
    borderRadius: RADII.sm,
    padding: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  macroVal: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  macroLabel: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  macroSub: {
    color: THEME.textMuted,
    fontSize: 9,
    marginTop: 2,
  },

  caloriesBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
    marginBottom: 10,
  },
  calBannerLabel: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 2,
  },
  calBannerVal: {
    fontSize: 16,
    fontWeight: '800',
  },

  waterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 8,
  },
  waterBannerText: {
    color: THEME.textSecondary,
    fontSize: 11,
  },
});
