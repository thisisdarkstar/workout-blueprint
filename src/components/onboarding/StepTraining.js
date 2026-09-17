import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import {
  EQUIPMENT_OPTIONS,
  DAYS_PER_WEEK_OPTIONS,
  SPLIT_OPTIONS,
  EXPERIENCE_LEVELS,
} from '../../utils/planGenerator';

export default function StepTraining({
  equipment,
  setEquipment,
  daysPerWeek,
  setDaysPerWeek,
  split,
  setSplit,
  experience,
  setExperience,
  activeGoalConfig,
}) {
  function triggerHaptic() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }

  return (
    <View>
      {/* Equipment Picker */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Available Equipment</Text>
        <Text style={styles.cardSub}>Exercises will be strictly matched to what you have access to.</Text>

        <View style={styles.optionGrid}>
          {EQUIPMENT_OPTIONS.map(eq => {
            const isSelected = equipment === eq.id;
            return (
              <TouchableOpacity
                key={eq.id}
                style={[
                  styles.optionCard,
                  isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '15' },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setEquipment(eq.id);
                }}
              >
                <Ionicons
                  name={eq.icon}
                  size={24}
                  color={isSelected ? activeGoalConfig.color : THEME.textSecondary}
                />
                <Text style={[styles.optionTitle, isSelected && { color: activeGoalConfig.color }]}>
                  {eq.label}
                </Text>
                <Text style={styles.optionDesc}>{eq.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Training Frequency */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weekly Frequency</Text>
        <Text style={styles.cardSub}>How many days per week can you consistently commit to training?</Text>

        <View style={styles.daysGrid}>
          {DAYS_PER_WEEK_OPTIONS.map(item => {
            const isSelected = daysPerWeek === item.days;
            return (
              <TouchableOpacity
                key={item.days}
                style={[
                  styles.dayOptionBtn,
                  isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '18' },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setDaysPerWeek(item.days);
                }}
              >
                <View style={styles.dayOptionHeader}>
                  <Text style={[styles.dayOptionDays, isSelected && { color: activeGoalConfig.color }]}>
                    {item.days} Days
                  </Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={activeGoalConfig.color} />
                  )}
                </View>
                <Text style={styles.dayOptionDesc}>{item.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Training Split */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Workout Split Structure</Text>
        <Text style={styles.cardSub}>Select your preferred muscle group division.</Text>

        <View style={styles.splitList}>
          {SPLIT_OPTIONS.map(sp => {
            const isSelected = split === sp.id;
            return (
              <TouchableOpacity
                key={sp.id}
                style={[
                  styles.splitItem,
                  isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '15' },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setSplit(sp.id);
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.splitTitle, isSelected && { color: activeGoalConfig.color }]}>
                    {sp.label}
                  </Text>
                  <Text style={styles.splitDesc}>{sp.desc}</Text>
                </View>
                {isSelected && (
                  <Ionicons name="radio-button-on" size={20} color={activeGoalConfig.color} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Experience Level */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Experience Level</Text>
        <Text style={styles.cardSub}>Determines baseline training volume and set progression.</Text>

        <View style={styles.expRow}>
          {EXPERIENCE_LEVELS.map(exp => {
            const isSelected = experience === exp.id;
            return (
              <TouchableOpacity
                key={exp.id}
                style={[
                  styles.expBtn,
                  isSelected && { borderColor: activeGoalConfig.color, backgroundColor: activeGoalConfig.color + '18' },
                ]}
                onPress={() => {
                  triggerHaptic();
                  setExperience(exp.id);
                }}
              >
                <Ionicons
                  name={exp.icon}
                  size={20}
                  color={isSelected ? activeGoalConfig.color : THEME.textMuted}
                />
                <Text style={[styles.expTitle, isSelected && { color: activeGoalConfig.color }]}>
                  {exp.label}
                </Text>
              </TouchableOpacity>
            );
          })}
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
  optionGrid: {
    gap: SPACING.sm,
  },
  optionCard: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  optionTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    marginTop: 6,
    marginBottom: 2,
  },
  optionDesc: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  daysGrid: {
    gap: SPACING.sm,
  },
  dayOptionBtn: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  dayOptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  dayOptionDays: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  dayOptionDesc: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  splitList: {
    gap: SPACING.sm,
  },
  splitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  splitTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    marginBottom: 2,
  },
  splitDesc: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  expRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  expBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.panel,
    borderWidth: 1.5,
    borderColor: THEME.border,
    gap: 6,
  },
  expTitle: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
});
