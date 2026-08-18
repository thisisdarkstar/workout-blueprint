import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart } from 'react-native-chart-kit';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { getPhase, PHASES, DAYS, DAY_TYPES, getWorkoutForDay } from '../data/workoutData';
import { getWeeklyWorkoutStats, getAllNotes } from '../database/db';

const { width } = Dimensions.get('window');

export default function StatsScreen() {
  const { currentWeek, totalWeeks, streak, startDate } = useApp();
  const [weekStats, setWeekStats] = useState([]);
  const [notesCount, setNotesCount] = useState(0);

  const phase = getPhase(currentWeek);
  const phaseInfo = PHASES[phase];

  const overallPct = Math.round(((currentWeek - 1) / totalWeeks) * 100);

  useEffect(() => {
    async function load() {
      const stats = await getWeeklyWorkoutStats(currentWeek);
      setWeekStats(stats);
      const notes = await getAllNotes();
      setNotesCount(notes.length);
    }
    load();
  }, [currentWeek]);

  // Build bar chart data for current week
  const chartLabels = DAYS.map(d => d.slice(0, 2));
  const chartData = DAYS.map((_, dayIdx) => {
    const dayExercises = getWorkoutForDay(currentWeek, dayIdx).exercises.length;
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.screenTitle}>Progress</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Overall Progress */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Overall Progress</Text>
          <Text style={styles.bigPct}>{overallPct}%</Text>
          <Text style={styles.bigPctSub}>Week {currentWeek} of {totalWeeks}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${overallPct}%`, backgroundColor: phaseInfo.color }]} />
          </View>
          {startDate && (
            <Text style={styles.startDateText}>
              Started: {(() => { const [y,m,d] = startDate.split('-').map(Number); return new Date(y, m-1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); })()}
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

        {/* Current Phase */}
        <View style={[styles.card, { borderTopColor: phaseInfo.color, borderTopWidth: 3 }]}>
          <View style={styles.phaseRow}>
            <View>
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

        {/* Phase Cards */}
        <Text style={styles.sectionTitle}>All Phases</Text>
        {Object.entries(PHASES).map(([num, p]) => {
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
          const exercises = getWorkoutForDay(currentWeek, i).exercises.length;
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
    flex: 1, backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    alignItems: 'center', borderTopWidth: 2, borderWidth: 1, borderColor: THEME.border,
  },
  icon: { fontSize: 20, marginBottom: 4 },
  value: { fontSize: FONTS.xl, fontWeight: 'bold' },
  label: { color: THEME.textSecondary, fontSize: FONTS.xs, textAlign: 'center', marginTop: 2 },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  topBar: { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: THEME.border, backgroundColor: THEME.panel },
  screenTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  content: { padding: SPACING.md },
  card: { backgroundColor: THEME.card, borderRadius: 12, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 1, borderColor: THEME.border },
  cardTitle: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: 4 },
  bigPct: { color: THEME.neon, fontSize: 52, fontWeight: 'bold' },
  bigPctSub: { color: THEME.textSecondary, fontSize: FONTS.sm, marginBottom: 8 },
  progressTrack: { height: 6, backgroundColor: THEME.border, borderRadius: 3, marginBottom: 6 },
  progressFill: { height: '100%', borderRadius: 3 },
  startDateText: { color: THEME.textMuted, fontSize: FONTS.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: SPACING.sm },
  phaseRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  phaseName: { fontSize: FONTS.lg, fontWeight: 'bold' },
  phaseWeeks: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  phaseFocus: { color: THEME.text, fontSize: FONTS.sm, marginTop: 2 },
  phasePct: { color: THEME.text, fontSize: FONTS.xl, fontWeight: 'bold' },
  phaseWeeksIn: { color: THEME.textMuted, fontSize: FONTS.xs },
  sectionTitle: { color: THEME.text, fontSize: FONTS.md, fontWeight: 'bold', marginTop: SPACING.md, marginBottom: SPACING.sm },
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
});
