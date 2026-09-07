import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { getPhase, PHASES, DAYS, DAY_TYPES } from '../data/workoutData';
import { getWeeklyWorkoutStats, getAllNotes } from '../database/db';
import WeightTracker from '../components/WeightTracker';

const { width } = Dimensions.get('window');

export default function StatsScreen() {
  const {
    currentWeek, totalWeeks, streak, startDate,
    getEffectiveWorkout, getEffectivePhases, getEffectiveDiet,
    customPlan, userProfile, getAllReviews, getWeeklyMealCompletions,
    getWeeklyWaterStats,
  } = useApp();

  const [weekStats, setWeekStats] = useState([]);
  const [notesCount, setNotesCount] = useState(0);
  const [pastReviews, setPastReviews] = useState([]);
  const [weeklyMealComps, setWeeklyMealComps] = useState([]);
  const [weeklyWater, setWeeklyWater] = useState([]);

  const effectivePhases = getEffectivePhases();
  const phase = getPhase(currentWeek);
  const phaseInfo = effectivePhases[phase] || PHASES[phase];

  const overallPct = Math.round(((currentWeek - 1) / totalWeeks) * 100);

  useEffect(() => {
    async function load() {
      const [stats, notes, reviews, mealComps, waterLogs] = await Promise.all([
        getWeeklyWorkoutStats(currentWeek),
        getAllNotes(),
        getAllReviews ? getAllReviews() : Promise.resolve([]),
        getWeeklyMealCompletions ? getWeeklyMealCompletions(currentWeek) : Promise.resolve([]),
        getWeeklyWaterStats ? getWeeklyWaterStats(currentWeek) : Promise.resolve([]),
      ]);
      setWeekStats(stats);
      setNotesCount(notes.length);
      setPastReviews(reviews);
      setWeeklyMealComps(mealComps);
      setWeeklyWater(waterLogs);
    }
    load();
  }, [currentWeek, getAllReviews, getWeeklyMealCompletions, getWeeklyWaterStats]);

  // Build bar chart data for current week using getEffectiveWorkout
  const chartLabels = DAYS.map(d => d.slice(0, 2));
  const chartData = DAYS.map((_, dayIdx) => {
    const dayExercises = getEffectiveWorkout(currentWeek, dayIdx).exercises.length;
    const stat = weekStats.find(s => s.day === dayIdx);
    return stat ? Math.round((stat.done / Math.max(dayExercises, 1)) * 100) : 0;
  });

  const chartConfig = {
    backgroundGradientFrom: THEME.card,
    backgroundGradientTo: THEME.card,
    color: (opacity = 1) => `rgba(0, 255, 136, ${opacity})`,
    labelColor: () => THEME.textSecondary,
    barPercentage: 0.6,
    decimalPlaces: 0,
    fillShadowGradientFrom: THEME.neon,
    fillShadowGradientTo: THEME.neon + '44',
    propsForBackgroundLines: { stroke: THEME.border, strokeWidth: 1 },
  };

  const weeksInPhase = currentWeek <= 4 ? currentWeek : currentWeek <= 8 ? currentWeek - 4 : currentWeek <= 12 ? currentWeek - 8 : currentWeek - 12;
  const phaseProgress = Math.round((weeksInPhase / 4) * 100);

  // Nutrition Stats Aggregation
  const nutritionSummary = useMemo(() => {
    const totalItemsCompleted = weeklyMealComps.length;
    const waterDaysTracked = weeklyWater.length;
    const avgGlasses = waterDaysTracked > 0
      ? Math.round(weeklyWater.reduce((acc, curr) => acc + (curr.glasses || 0), 0) / waterDaysTracked)
      : 0;

    return {
      itemsLogged: totalItemsCompleted,
      waterDaysTracked,
      avgGlasses,
    };
  }, [weeklyMealComps, weeklyWater]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.screenTitle}>Progress & Analytics</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Weight & Body Progress Card */}
        <WeightTracker />

        {/* Overall Progress */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Overall Journey Progress</Text>
          <Text style={styles.bigPct}>{overallPct}%</Text>
          <Text style={styles.bigPctSub}>Week {currentWeek} of {totalWeeks}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${overallPct}%`, backgroundColor: phaseInfo.color }]} />
          </View>
          {startDate && (
            <Text style={styles.startDateText}>
              Started: {(() => {
                const [y, m, d] = startDate.split('-').map(Number);
                return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
              })()}
            </Text>
          )}
        </View>

        {/* Stats Grid */}
        <View style={styles.grid}>
          <StatCard value={streak} label="Day Streak" icon="flame" color={THEME.orange} />
          <StatCard value={`W${currentWeek}`} label="Current Week" icon="calendar" color={THEME.cyan} />
          <StatCard value={`Ph.${phase}`} label={phaseInfo.name} icon="star" color={phaseInfo.color} />
          <StatCard value={notesCount} label="Notes Written" icon="document-text" color={THEME.accent} />
        </View>

        {/* Nutrition & Hydration Summary Card */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Ionicons name="restaurant-outline" size={18} color={THEME.orange} />
            <Text style={[styles.cardTitle, { color: THEME.text, marginBottom: 0 }]}>Nutrition & Hydration</Text>
          </View>

          <View style={styles.nutriRow}>
            <View style={styles.nutriBox}>
              <Text style={[styles.nutriVal, { color: THEME.orange }]}>{nutritionSummary.itemsLogged}</Text>
              <Text style={styles.nutriLabel}>Meal Items Logged</Text>
              <Text style={styles.nutriSub}>This Week</Text>
            </View>

            <View style={styles.nutriDivider} />

            <View style={styles.nutriBox}>
              <Text style={[styles.nutriVal, { color: THEME.cyan }]}>
                {nutritionSummary.avgGlasses}
              </Text>
              <Text style={styles.nutriLabel}>Avg Glasses/Day</Text>
              <Text style={styles.nutriSub}>Target: {customPlan?.targets?.waterGlasses || 12}</Text>
            </View>

            <View style={styles.nutriDivider} />

            <View style={styles.nutriBox}>
              <Text style={[styles.nutriVal, { color: THEME.neon }]}>
                {customPlan?.targets?.proteinGrams || 140}g
              </Text>
              <Text style={styles.nutriLabel}>Target Protein</Text>
              <Text style={styles.nutriSub}>Daily Goal</Text>
            </View>
          </View>
        </View>

        {/* Current Phase */}
        <View style={[styles.card, { borderTopColor: phaseInfo.color, borderTopWidth: 3 }]}>
          <View style={styles.phaseRow}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={[styles.phaseName, { color: phaseInfo.color }]}>{phaseInfo.name}</Text>
              <Text style={styles.phaseWeeks}>{phaseInfo.weeks}</Text>
              <Text style={styles.phaseFocus}>{phaseInfo.focus}</Text>
            </View>
            <Text style={styles.phasePct}>{phaseProgress}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${phaseProgress}%`, backgroundColor: phaseInfo.color }]} />
          </View>
          <Text style={styles.phaseWeeksIn}>Week {weeksInPhase} of 4 in this phase</Text>
        </View>

        {/* Weekly Bar Chart */}
        <Text style={styles.sectionTitle}>This Week's Completion</Text>
        <View style={styles.chartCard}>
          <BarChart
            data={{ labels: chartLabels, datasets: [{ data: chartData }] }}
            width={width - SPACING.md * 2 - SPACING.md * 2}
            height={180}
            chartConfig={chartConfig}
            style={styles.chart}
            fromZero
            withInnerLines={false}
            showValuesOnTopOfBars={false}
            yAxisSuffix="%"
            yAxisInterval={25}
          />
        </View>

        {/* Weekly Day Details */}
        <Text style={styles.sectionTitle}>Weekly Schedule</Text>
        {DAYS.map((day, i) => {
          const dayType = DAY_TYPES[i];
          const stat = weekStats.find(s => s.day === i);
          const exercises = getEffectiveWorkout(currentWeek, i).exercises.length;
          const done = stat?.done || 0;
          const pct = exercises > 0 ? Math.round((done / exercises) * 100) : 0;
          return (
            <View key={i} style={styles.dayRow}>
              <Text style={styles.dayIcon}>{dayType.icon}</Text>
              <View style={styles.dayInfo}>
                <Text style={styles.dayName}>{day}</Text>
                <Text style={styles.dayType}>{dayType.label}</Text>
              </View>
              <View style={styles.dayProgress}>
                <View style={styles.dayTrack}>
                  <View style={[styles.dayFill, { width: `${pct}%` }]} />
                </View>
                <Text style={styles.dayPct}>{done}/{exercises}</Text>
              </View>
            </View>
          );
        })}

        {/* Weekly Reviews History */}
        {pastReviews && pastReviews.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Weekly Reflections ⭐</Text>
            {pastReviews.map((rev, idx) => (
              <View key={rev.week || idx} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <Text style={styles.reviewWeek}>Week {rev.week} Review</Text>
                  <Text style={styles.reviewStars}>
                    {'⭐'.repeat(Math.max(1, Math.min(5, rev.rating || 1)))}
                  </Text>
                </View>
                {rev.reflection ? (
                  <Text style={styles.reviewReflection}>"{rev.reflection}"</Text>
                ) : null}
              </View>
            ))}
          </>
        )}

        {/* All Phases List */}
        <Text style={styles.sectionTitle}>Program Phases</Text>
        {Object.entries(effectivePhases).map(([num, p]) => {
          const phNum = parseInt(num);
          const isCurrent = phase === phNum;
          const isDone = phase > phNum;
          return (
            <View key={num} style={[styles.phaseCard, { borderLeftColor: p.color, opacity: isDone ? 0.6 : 1 }]}>
              <View style={styles.phaseCardRow}>
                <Text style={[styles.phaseCardName, { color: p.color }]}>
                  {isDone ? '✓ ' : isCurrent ? '▶ ' : ''}{p.name}
                </Text>
                <Text style={styles.phaseCardWeeks}>{p.weeks}</Text>
              </View>
              <Text style={styles.phaseCardFocus}>{p.focus}</Text>
            </View>
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ value, label, icon, color }) {
  return (
    <View style={[statStyles.card, { borderTopColor: color }]}>
      <Ionicons name={icon} size={20} color={color} style={statStyles.icon} />
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    width: '48%', backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    alignItems: 'center', borderTopWidth: 2, borderWidth: 1, borderColor: THEME.border,
  },
  icon: { marginBottom: 4 },
  value: { fontSize: FONTS.xl, fontWeight: 'bold' },
  label: { color: THEME.textSecondary, fontSize: FONTS.xs, textAlign: 'center', marginTop: 2 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  topBar: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: THEME.border, backgroundColor: THEME.panel },
  screenTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  content: { padding: SPACING.md },
  card: { backgroundColor: THEME.card, borderRadius: 12, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: THEME.border },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: SPACING.sm },
  cardTitle: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: 4, fontWeight: '600' },
  bigPct: { color: THEME.neon, fontSize: 52, fontWeight: 'bold' },
  bigPctSub: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: 8 },
  progressTrack: { height: 6, backgroundColor: THEME.border, borderRadius: 3, marginBottom: 6 },
  progressFill: { height: '100%', borderRadius: 3 },
  startDateText: { color: THEME.textMuted, fontSize: FONTS.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: SPACING.sm, marginBottom: SPACING.sm },
  phaseRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  phaseName: { fontSize: FONTS.lg, fontWeight: 'bold' },
  phaseWeeks: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  phaseFocus: { color: THEME.text, fontSize: FONTS.sm, marginTop: 2 },
  phasePct: { color: THEME.text, fontSize: FONTS.xl, fontWeight: 'bold' },
  phaseWeeksIn: { color: THEME.textMuted, fontSize: FONTS.xs },
  sectionTitle: { color: THEME.text, fontSize: FONTS.md, fontWeight: 'bold', marginTop: SPACING.md, marginBottom: SPACING.sm },

  // Nutrition Stats
  nutriRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 8 },
  nutriBox: { alignItems: 'center', flex: 1 },
  nutriVal: { fontSize: FONTS.xxl, fontWeight: 'bold' },
  nutriLabel: { color: THEME.text, fontSize: FONTS.xs, fontWeight: '600', marginTop: 2, textAlign: 'center' },
  nutriSub: { color: THEME.textMuted, fontSize: 10, marginTop: 1 },
  nutriDivider: { width: 1, height: 36, backgroundColor: THEME.border },

  phaseCard: {
    backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    marginBottom: SPACING.sm, borderLeftWidth: 3, borderWidth: 1, borderColor: THEME.border,
  },
  phaseCardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  phaseCardName: { fontSize: FONTS.sm, fontWeight: 'bold' },
  phaseCardWeeks: { color: THEME.textSecondary, fontSize: FONTS.xs },
  phaseCardFocus: { color: THEME.textSecondary, fontSize: FONTS.xs },
  chartCard: { backgroundColor: THEME.card, borderRadius: 12, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: THEME.border, overflow: 'hidden' },
  chart: { borderRadius: 8 },
  dayRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.card, borderRadius: 10, padding: 10, marginBottom: SPACING.xs, borderWidth: 1, borderColor: THEME.border, gap: 10 },
  dayIcon: { fontSize: 18, width: 24, textAlign: 'center' },
  dayInfo: { flex: 1 },
  dayName: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600' },
  dayType: { color: THEME.textSecondary, fontSize: FONTS.xs },
  dayProgress: { flexDirection: 'row', alignItems: 'center', gap: 8, width: 100 },
  dayTrack: { flex: 1, height: 4, backgroundColor: THEME.border, borderRadius: 2 },
  dayFill: { height: '100%', backgroundColor: THEME.neon, borderRadius: 2 },
  dayPct: { color: THEME.textSecondary, fontSize: FONTS.xs, width: 32, textAlign: 'right' },

  // Reviews
  reviewCard: {
    backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    marginBottom: SPACING.xs, borderWidth: 1, borderColor: THEME.border,
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  reviewWeek: { color: THEME.text, fontSize: FONTS.sm, fontWeight: 'bold' },
  reviewStars: { fontSize: 14 },
  reviewReflection: { color: THEME.textSecondary, fontSize: FONTS.xs, fontStyle: 'italic', lineHeight: 18 },
});
