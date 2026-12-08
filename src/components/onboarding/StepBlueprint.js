import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import { DAYS } from '../../data/workoutData';

const DAY_ICONS = {
  push: 'barbell-outline',
  pull: 'barbell-outline',
  arms: 'fitness-outline',
  chest: 'body-outline',
  back: 'body-outline',
  shoulders: 'body-outline',
  legs: 'walk-outline',
  lower: 'walk-outline',
  upper: 'body-outline',
  fullbody: 'fitness-outline',
  boxing: 'hand-left-outline',
  boxingHiit: 'flash-outline',
  hiit: 'flash-outline',
  cardio: 'heart-outline',
  core: 'refresh-outline',
  sport: 'trophy-outline',
  rest: 'bed-outline',
  fullRest: 'bed-outline',
};

const TRAINING_DAY_ICON = 'barbell-outline';
const REST_DAY_ICON = 'bed-outline';

function dayIconFor(dayItem) {
  if (dayItem?.isRest) return REST_DAY_ICON;
  const raw = String(dayItem?.type || '');
  const base = raw.replace(/_[a-z0-9]+$/i, '');
  return DAY_ICONS[raw] || DAY_ICONS[base] || TRAINING_DAY_ICON;
}

function dayFocusFor(dayItem) {
  if (dayItem?.isRest) return 'Recovery';
  const raw = String(dayItem?.type || '');
  const base = raw.replace(/_[a-z0-9]+$/i, '').replace(/([a-z])([A-Z])/g, '$1 $2').trim();
  if (!base) return 'Training';
  return base.replace(/(^|\s)\w/g, m => m.toUpperCase());
}

export default function StepBlueprint({
  generatedPlan,
  activeGoalConfig,
  daysPerWeek,
  experience,
  sampleTrainingDay,
  sampleRoutine,
  phases = [],
}) {
  const schedule = generatedPlan?.weeklySchedule || generatedPlan?.schedule || [];

  return (
    <View>
      {/* Program Summary Hero */}
      <View style={[styles.card, { borderColor: activeGoalConfig.color, borderWidth: 1.5 }]}>
        <View style={styles.planBanner}>
          <View style={[styles.planBadge, { backgroundColor: activeGoalConfig.color }]}>
            <Ionicons name={activeGoalConfig.icon} size={16} color={THEME.background} />
            <Text style={styles.planBadgeText}>{activeGoalConfig.title}</Text>
          </View>
          <Text style={styles.planChangeText}>
            {daysPerWeek} Days/Wk · {experience.toUpperCase()}
          </Text>
        </View>

        <Text style={styles.cardTitle}>Weekly Training Blueprint</Text>
        <Text style={styles.cardSub}>
          Your customized 7-day schedule with built-in muscular recovery days:
        </Text>

        {/* 7-Day Schedule Tiles */}
        <View style={styles.scheduleGrid}>
          {schedule.map((dayItem, idx) => (
            <View
              key={idx}
              style={[
                styles.scheduleTile,
                dayItem.isRest && styles.scheduleTileRest,
              ]}
            >
              <View style={styles.tileHeader}>
                <Text style={[styles.tileDay, !dayItem.isRest && { color: THEME.primary }]}>
                  {DAYS[idx] || dayItem.dayName || `Day ${idx + 1}`}
                </Text>
                <Ionicons
                  name={dayIconFor(dayItem)}
                  size={16}
                  color={dayItem.isRest ? THEME.textMuted : THEME.primary}
                />
              </View>
              <Text style={[styles.tileTitle, dayItem.isRest && styles.tileTitleRest]} numberOfLines={1}>
                {dayItem.label || 'Rest & Recovery'}
              </Text>
              <Text style={styles.tileFocus} numberOfLines={1}>{dayItem.focus || dayFocusFor(dayItem)}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Sample Day Routine Details */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sample {sampleTrainingDay?.dayName || 'Day 1'} Routine</Text>
        <Text style={styles.cardSub}>
          {sampleRoutine?.title || sampleTrainingDay?.label || 'Core Workout'} · {sampleTrainingDay?.focus || 'Key Movements'}
        </Text>

        <View style={styles.sampleExList}>
          {(sampleRoutine?.exercises || []).slice(0, 7).map((ex, i) => {
            let displayName = ex.name;
            let displaySubtitle = ex.reps ? `${ex.sets || 3} sets × ${ex.reps} reps` : (ex.duration || '3 sets');
            if (typeof ex.name === 'string' && (ex.name.includes(': ') || ex.name.includes(' - ') || ex.name.includes(' + '))) {
              if (ex.name.includes(': ')) {
                const parts = ex.name.split(': ');
                displayName = parts[0];
                displaySubtitle = parts[1].replace(/\s*\+\s*/g, ' · ');
              } else if (ex.name.includes(' - ')) {
                const parts = ex.name.split(' - ');
                displayName = parts[0];
                displaySubtitle = parts[1].replace(/\s*\+\s*/g, ' · ');
              }
            }

            return (
              <View key={i} style={styles.sampleExRow}>
                <View style={styles.sampleExNumWrap}>
                  <Text style={styles.sampleExNum}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.sampleExName} numberOfLines={1}>{displayName}</Text>
                  <Text style={styles.sampleExTarget} numberOfLines={2}>
                    {displaySubtitle}
                  </Text>
                </View>
                <View style={styles.sampleExBadge}>
                  <Text style={styles.sampleExBadgeText}>
                    {ex.duration || `${ex.sets || ex.suggestedSets || 3} sets`}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* 16-Week Periodization Roadmap */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>16-Week Periodization Roadmap</Text>
        <Text style={styles.cardSub}>Progressive overload cycles adapt to your performance data.</Text>

        {phases.map(([num, phase]) => (
          <View key={num} style={[styles.phaseCard, { borderLeftColor: phase?.color || THEME.neon }]}>
            <View style={styles.phaseHeader}>
              <Text style={[styles.phaseName, { color: phase?.color || THEME.neon }]}>{phase?.name || `Phase ${num}`}</Text>
              <Text style={styles.phaseWeeks}>{phase?.weeks || ''}</Text>
            </View>
            <Text style={styles.phaseFocus}>{phase?.focus || ''}</Text>
          </View>
        ))}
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
  planBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  planBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.sm,
  },
  planBadgeText: {
    color: THEME.background,
    fontSize: FONTS.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  planChangeText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  scheduleGrid: {
    gap: 8,
  },
  scheduleTile: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: THEME.neon,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  scheduleTileRest: {
    borderLeftColor: THEME.border,
    opacity: 0.75,
  },
  tileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  tileDay: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tileTitle: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
    marginBottom: 2,
  },
  tileTitleRest: {
    color: THEME.textSecondary,
  },
  tileFocus: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  sampleExList: {
    gap: 8,
  },
  sampleExRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  sampleExNumWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: THEME.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sampleExNum: {
    color: THEME.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  sampleExName: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
    marginBottom: 2,
  },
  sampleExTarget: {
    color: THEME.textSecondary,
    fontSize: 11,
  },
  sampleExBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.sm,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  sampleExBadgeText: {
    color: THEME.neon,
    fontSize: 10,
    fontWeight: '700',
  },
  phaseCard: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  phaseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  phaseName: {
    fontSize: FONTS.md,
    fontWeight: '800',
  },
  phaseWeeks: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  phaseFocus: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
});
