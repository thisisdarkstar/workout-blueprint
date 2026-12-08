import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { getPhase, PHASES, DAYS, DAY_TYPES } from '../data/workoutData';
import { getWeeklyWorkoutStats, getAllNotes, getWeeklyVolumeStats } from '../database/db';
import WeightTracker from '../components/WeightTracker';

const TABS = [
  { id: 'overview', label: 'Overview', icon: 'pie-chart-outline' },
  { id: 'volume', label: 'Volume & Splits', icon: 'barbell-outline' },
  { id: 'habits', label: 'Habits & Body', icon: 'body-outline' },
];

export default function StatsScreen() {
  const {
    currentWeek, totalWeeks, streak, startDate,
    getEffectiveWorkout, getEffectivePhases, isEffectiveRest,
    customPlan, userProfile, getAllReviews, getWeeklyMealCompletions,
    getWeeklyWaterStats, latestWeight,
  } = useApp();

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedDayIdx, setSelectedDayIdx] = useState(new Date().getDay() === 0 ? 6 : new Date().getDay() - 1);
  const [weekStats, setWeekStats] = useState([]);
  const [notesCount, setNotesCount] = useState(0);
  const [pastReviews, setPastReviews] = useState([]);
  const [weeklyMealComps, setWeeklyMealComps] = useState([]);
  const [weeklyWater, setWeeklyWater] = useState([]);
  const [volumeStats, setVolumeStats] = useState({ totalVolume: 0, totalSets: 0 });

  const effectivePhases = getEffectivePhases();
  const phase = getPhase(currentWeek);
  const phaseInfo = effectivePhases[phase] || PHASES[phase] || { name: `Phase ${phase}`, weeks: 'Weeks 1-4', color: THEME.neon, focus: 'Foundation' };

  const overallPct = Math.min(100, Math.round(((currentWeek - 1) / Math.max(1, totalWeeks)) * 100));
  const weeksInPhase = ((currentWeek - 1) % 4) + 1;
  const phaseProgress = Math.round((weeksInPhase / 4) * 100);

  useEffect(() => {
    async function load() {
      const [stats, notes, reviews, mealComps, waterLogs, volStats] = await Promise.all([
        getWeeklyWorkoutStats(currentWeek),
        getAllNotes(),
        getAllReviews ? getAllReviews() : Promise.resolve([]),
        getWeeklyMealCompletions ? getWeeklyMealCompletions(currentWeek) : Promise.resolve([]),
        getWeeklyWaterStats ? getWeeklyWaterStats(currentWeek) : Promise.resolve([]),
        getWeeklyVolumeStats ? getWeeklyVolumeStats(currentWeek) : Promise.resolve({ totalVolume: 0, totalSets: 0 }),
      ]);
      setWeekStats(stats);
      setNotesCount(notes.length);
      setPastReviews(reviews);
      setWeeklyMealComps(mealComps);
      setWeeklyWater(waterLogs);
      setVolumeStats(volStats);
    }
    load();
  }, [currentWeek, getAllReviews, getWeeklyMealCompletions, getWeeklyWaterStats]);

  // Aggregate completion data per day
  const dailyMatrix = useMemo(() => {
    return DAYS.map((dayName, dayIdx) => {
      const workout = getEffectiveWorkout(currentWeek, dayIdx);
      const isRest = workout?.isRest || isEffectiveRest(dayIdx);
      const totalExs = workout?.exercises?.length || 0;
      const stat = weekStats.find(s => s.day === dayIdx);
      const done = stat?.done || 0;
      const pct = totalExs > 0 ? Math.min(100, Math.round((done / totalExs) * 100)) : 0;
      return {
        dayIdx,
        dayName,
        shortDay: dayName.slice(0, 2),
        isRest,
        totalExs,
        done,
        pct,
        workout,
      };
    });
  }, [currentWeek, weekStats, getEffectiveWorkout, isEffectiveRest]);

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

  // Muscle Group Split Distribution across current routine
  const muscleDistribution = useMemo(() => {
    const map = {};
    let totalExercises = 0;

    DAYS.forEach((_, dayIdx) => {
      const w = getEffectiveWorkout(currentWeek, dayIdx);
      if (w?.isRest || !w?.exercises) return;

      w.exercises.forEach(ex => {
        if (ex.duration && !ex.sets) return; // skip simple warm-up / cool-down stretches
        const group = ex.muscleGroup || detectMuscleGroup(ex.name);
        map[group] = (map[group] || 0) + 1;
        totalExercises++;
      });
    });

    const colors = {
      Chest: '#38bdf8',
      Back: '#818cf8',
      Shoulders: '#f59e0b',
      Triceps: '#fb7185',
      Biceps: '#ec4899',
      Forearms: '#14b8a6',
      Legs: '#10b981',
      Core: '#a855f7',
      'Boxing Skills': '#f97316',
      'Cardio & Conditioning': '#f43f5e',
      Cardio: '#f43f5e',
      Arms: '#ec4899',
      Other: '#94a3b8',
    };

    const list = Object.entries(map).map(([name, count]) => {
      const pct = totalExercises > 0 ? Math.round((count / totalExercises) * 100) : 0;
      return {
        name,
        count,
        pct,
        color: colors[name] || colors.Other,
      };
    });

    list.sort((a, b) => b.count - a.count);
    return { list, totalExercises };
  }, [currentWeek, getEffectiveWorkout]);

  // Selected Day Workout details
  const selectedDayData = dailyMatrix[selectedDayIdx] || dailyMatrix[0];

  const totalWeeklyDone = dailyMatrix.reduce((acc, d) => acc + (d.isRest ? 0 : d.done), 0);
  const totalWeeklyTarget = dailyMatrix.reduce((acc, d) => acc + (d.isRest ? 0 : d.totalExs), 0);
  const weeklyCompletionRate = totalWeeklyTarget > 0 ? Math.round((totalWeeklyDone / totalWeeklyTarget) * 100) : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Progress & Analytics</Text>
          <Text style={styles.headerSubtitle}>
            Week {currentWeek} of {totalWeeks} · {phaseInfo.name}
          </Text>
        </View>
        <View style={[styles.phaseBadge, { borderColor: phaseInfo.color + '55', backgroundColor: phaseInfo.color + '1a' }]}>
          <View style={[styles.phaseDot, { backgroundColor: phaseInfo.color }]} />
          <Text style={[styles.phaseBadgeText, { color: phaseInfo.color }]}>Phase {phase}</Text>
        </View>
      </View>

      {/* Modern Segmented Navigation Tabs */}
      <View style={styles.segmentWrapper}>
        <View style={styles.segmentContainer}>
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                style={[styles.segmentBtn, isSelected && styles.segmentBtnActive]}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setActiveTab(tab.id);
                }}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={tab.icon}
                  size={15}
                  color={isSelected ? '#ffffff' : THEME.textSecondary}
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.segmentBtnText, isSelected && styles.segmentBtnTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scrollContent, isTablet && styles.contentTablet]}
        showsVerticalScrollIndicator={false}
      >
        {/* ==================================================================== */}
        {/* TAB 1: OVERVIEW                                                      */}
        {/* ==================================================================== */}
        {activeTab === 'overview' && (
          <>
            {/* Obsidian Glass Hero Card: Program Radial Metric */}
            <View style={styles.heroCard}>
              <View style={styles.heroGlow} />
              <View style={styles.heroRow}>
                {/* Circular Gauge Representation */}
                <View style={styles.circularGaugeContainer}>
                  <View style={[styles.circularRingTrack, { borderColor: THEME.surfaceHighlight }]}>
                    <View
                      style={[
                        styles.circularRingActive,
                        { borderColor: phaseInfo.color, transform: [{ rotate: `${Math.min(360, overallPct * 3.6)}deg` }] },
                      ]}
                    />
                    <View style={styles.circularRingInner}>
                      <Text style={[styles.heroPctText, { color: phaseInfo.color }]}>{overallPct}%</Text>
                      <Text style={styles.heroPctLabel}>Journey</Text>
                    </View>
                  </View>
                </View>

                {/* Hero Summary Info */}
                <View style={styles.heroMeta}>
                  <View style={styles.phasePillRow}>
                    <Ionicons name="sparkles" size={13} color={phaseInfo.color} />
                    <Text style={[styles.phasePillText, { color: phaseInfo.color }]}>
                      {phaseInfo.name.toUpperCase()}
                    </Text>
                  </View>

                  <Text style={styles.heroMainTitle}>{phaseInfo.focus}</Text>

                  <View style={styles.heroProgressTrack}>
                    <View style={[styles.heroProgressFill, { width: `${phaseProgress}%`, backgroundColor: phaseInfo.color }]} />
                  </View>
                  <Text style={styles.heroProgressLabel}>
                    Week {weeksInPhase} of 4 in this phase ({phaseProgress}%)
                  </Text>
                </View>
              </View>

              {startDate && (
                <View style={styles.heroFooter}>
                  <Ionicons name="calendar-outline" size={12} color={THEME.textMuted} />
                  <Text style={styles.heroStartDate}>
                    Program Started: {(() => {
                      const [y, m, d] = startDate.split('-').map(Number);
                      return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
                    })()}
                  </Text>
                </View>
              )}
            </View>

            {/* Core 4-KPI Grid */}
            <View style={styles.kpiGrid}>
              <KpiCard
                icon="flame"
                color={THEME.orange}
                value={`${streak} ${streak === 1 ? 'Day' : 'Days'}`}
                label="Active Streak"
                sub="Consistency"
              />
              <KpiCard
                icon="checkmark-done-circle"
                color={THEME.cyan}
                value={`${weeklyCompletionRate}%`}
                label="Weekly Finish"
                sub={`${totalWeeklyDone}/${totalWeeklyTarget} exercises`}
              />
              <KpiCard
                icon="barbell"
                color={THEME.neon}
                value={volumeStats.totalVolume > 0 ? `${(volumeStats.totalVolume / 1000).toFixed(1)}k kg` : '0 kg'}
                label="Volume Load"
                sub={`${volumeStats.totalSets} sets done`}
              />
              <KpiCard
                icon="water"
                color="#60a5fa"
                value={`${nutritionSummary.avgGlasses} gls`}
                label="Daily Water"
                sub={`Goal: ${customPlan?.targets?.waterGlasses || 12}/day`}
              />
            </View>

            {/* Custom Interactive 7-Day Matrix (Replacing broken BarChart) */}
            <View style={styles.matrixCard}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="calendar" size={17} color={THEME.neon} />
                  <Text style={styles.cardSectionTitle}>This Week's Activity Matrix</Text>
                </View>
                <View style={styles.pillTag}>
                  <Text style={styles.pillTagText}>{totalWeeklyDone} Done</Text>
                </View>
              </View>

              <Text style={styles.cardSubtitle}>
                Tap any day below to inspect targeted muscle focus & completion.
              </Text>

              {/* 7 Columns for Mon - Sun */}
              <View style={styles.matrixColsRow}>
                {dailyMatrix.map((item) => {
                  const isSelected = selectedDayIdx === item.dayIdx;
                  return (
                    <TouchableOpacity
                      key={item.dayIdx}
                      style={[
                        styles.matrixColBtn,
                        isSelected && styles.matrixColBtnSelected,
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync().catch(() => {});
                        setSelectedDayIdx(item.dayIdx);
                      }}
                      activeOpacity={0.8}
                    >
                      {/* Top label / status */}
                      <Text style={[styles.matrixPctLabel, isSelected && { color: THEME.cyan }]}>
                        {item.isRest ? 'REST' : `${item.pct}%`}
                      </Text>

                      {/* Capsule Bar */}
                      <View style={styles.matrixBarTrack}>
                        {item.isRest ? (
                          <View style={styles.matrixRestDot} />
                        ) : (
                          <View
                            style={[
                              styles.matrixBarFill,
                              {
                                height: `${Math.max(8, item.pct)}%`,
                                backgroundColor: item.pct === 100 ? THEME.neon : THEME.cyan,
                              },
                            ]}
                          />
                        )}
                      </View>

                      {/* Day Label Pill */}
                      <View style={[styles.matrixDayBadge, isSelected && styles.matrixDayBadgeSelected]}>
                        <Text style={[styles.matrixDayText, isSelected && styles.matrixDayTextSelected]}>
                          {item.shortDay}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Selected Day Inspector Panel */}
              <View style={styles.dayInspectorCard}>
                <View style={styles.dayInspectorHeader}>
                  <Text style={styles.dayInspectorIcon}>
                    {selectedDayData.workout?.dayIcon || (selectedDayData.isRest ? '😴' : '💪')}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.dayInspectorTitle}>
                      {selectedDayData.dayName} · {selectedDayData.workout?.title || (selectedDayData.isRest ? 'Rest & Muscle Recovery' : 'Workout')}
                    </Text>
                    <Text style={styles.dayInspectorSub}>
                      {selectedDayData.isRest
                        ? 'Hydrate, eat clean protein & sleep 8+ hours'
                        : `${selectedDayData.done} of ${selectedDayData.totalExs} exercises completed (${selectedDayData.pct}%)`}
                    </Text>
                  </View>
                  <View style={[
                    styles.statusPill,
                    selectedDayData.isRest ? styles.statusPillRest : selectedDayData.pct === 100 ? styles.statusPillDone : styles.statusPillProgress,
                  ]}>
                    <Text style={styles.statusPillText}>
                      {selectedDayData.isRest ? 'RECOVERY' : selectedDayData.pct === 100 ? 'COMPLETE' : `${selectedDayData.pct}%`}
                    </Text>
                  </View>
                </View>

                {!selectedDayData.isRest && (
                  <View style={styles.inspectorProgressTrack}>
                    <View
                      style={[
                        styles.inspectorProgressFill,
                        {
                          width: `${selectedDayData.pct}%`,
                          backgroundColor: selectedDayData.pct === 100 ? THEME.neon : THEME.cyan,
                        },
                      ]}
                    />
                  </View>
                )}
              </View>
            </View>

            {/* 16-Week Periodization Roadmap */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="map-outline" size={17} color={THEME.cyan} />
                  <Text style={styles.cardSectionTitle}>16-Week Periodization Roadmap</Text>
                </View>
                <Text style={styles.phaseStepCount}>Phase {phase}/4</Text>
              </View>

              {Object.entries(effectivePhases || {}).map(([numStr, p]) => {
                const phNum = parseInt(numStr, 10);
                const isCurrent = phase === phNum;
                const isDone = phase > phNum;
                const cardColor = p?.color || THEME.neon;

                return (
                  <View
                    key={numStr}
                    style={[
                      styles.roadmapPhaseCard,
                      isCurrent && { borderColor: cardColor, backgroundColor: cardColor + '0d' },
                      isDone && { opacity: 0.65 },
                    ]}
                  >
                    <View style={styles.roadmapHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={[styles.roadmapPhaseBadge, { backgroundColor: cardColor }]}>
                          <Text style={styles.roadmapPhaseBadgeText}>{phNum}</Text>
                        </View>
                        <View>
                          <Text style={[styles.roadmapPhaseName, isCurrent && { color: cardColor }]}>
                            {p?.name || `Phase ${numStr}`}
                          </Text>
                          <Text style={styles.roadmapWeeksText}>{p?.weeks || ''}</Text>
                        </View>
                      </View>

                      <View style={[
                        styles.roadmapStatusTag,
                        isDone && styles.roadmapStatusTagDone,
                        isCurrent && { backgroundColor: cardColor + '22', borderColor: cardColor },
                      ]}>
                        <Text style={[
                          styles.roadmapStatusTagText,
                          isCurrent && { color: cardColor },
                          isDone && { color: THEME.neon },
                        ]}>
                          {isDone ? 'COMPLETED' : isCurrent ? 'CURRENT' : 'UPCOMING'}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.roadmapFocusText}>{p?.focus || ''}</Text>
                  </View>
                );
              })}
            </View>
          </>
        )}

        {/* ==================================================================== */}
        {/* TAB 2: VOLUME & SPLITS                                               */}
        {/* ==================================================================== */}
        {activeTab === 'volume' && (
          <>
            {/* Progressive Overload Hero Card */}
            <View style={[styles.card, { borderColor: THEME.neon + '55' }]}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="barbell" size={18} color={THEME.neon} />
                  <Text style={styles.cardSectionTitle}>Progressive Overload Load</Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: THEME.neon + '22', borderColor: THEME.neon }]}>
                  <Text style={[styles.statusPillText, { color: THEME.neon }]}>WEEK {currentWeek}</Text>
                </View>
              </View>

              <View style={styles.volumeMetricsRow}>
                <View style={styles.volumeMetricBox}>
                  <Text style={[styles.volumeMetricValue, { color: THEME.neon }]}>
                    {volumeStats.totalVolume.toLocaleString()}
                    <Text style={styles.volumeMetricUnit}> kg</Text>
                  </Text>
                  <Text style={styles.volumeMetricLabel}>Total Volume Lifted</Text>
                  <Text style={styles.volumeMetricSub}>Weight × Reps this week</Text>
                </View>

                <View style={styles.volumeDivider} />

                <View style={styles.volumeMetricBox}>
                  <Text style={[styles.volumeMetricValue, { color: THEME.cyan }]}>
                    {volumeStats.totalSets}
                  </Text>
                  <Text style={styles.volumeMetricLabel}>Working Sets Done</Text>
                  <Text style={styles.volumeMetricSub}>
                    {volumeStats.totalSets > 0 ? `~${Math.round(volumeStats.totalVolume / volumeStats.totalSets)} kg / set` : 'Log sets in workout'}
                  </Text>
                </View>
              </View>

              <View style={styles.overloadStageBanner}>
                <Ionicons name="trending-up" size={16} color={THEME.neon} />
                <Text style={styles.overloadStageText}>
                  Progressive Overload: Sets & reps increase weekly to force adaptation.
                </Text>
              </View>
            </View>

            {/* Muscle Group Distribution */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="pie-chart" size={17} color={THEME.cyan} />
                  <Text style={styles.cardSectionTitle}>Muscle Group Volume Split</Text>
                </View>
                <Text style={styles.pillTagText}>{muscleDistribution.totalExercises} Total Exercises</Text>
              </View>

              <Text style={styles.cardSubtitle}>
                Target workload distribution across your scheduled workout routine.
              </Text>

              <View style={styles.muscleList}>
                {muscleDistribution.list.map((m) => (
                  <View key={m.name} style={styles.muscleRow}>
                    <View style={styles.muscleInfo}>
                      <View style={[styles.muscleColorDot, { backgroundColor: m.color }]} />
                      <Text style={styles.muscleName}>{m.name}</Text>
                    </View>
                    <View style={styles.muscleBarContainer}>
                      <View style={styles.muscleBarTrack}>
                        <View style={[styles.muscleBarFill, { width: `${m.pct}%`, backgroundColor: m.color }]} />
                      </View>
                    </View>
                    <Text style={styles.musclePctText}>{m.pct}% ({m.count})</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Full 7-Day Workout Routine Schedule */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="list" size={17} color={THEME.orange} />
                  <Text style={styles.cardSectionTitle}>Weekly Schedule & Drilldown</Text>
                </View>
                <Text style={styles.pillTagText}>Week {currentWeek}</Text>
              </View>

              {DAYS.map((day, i) => {
                const workout = getEffectiveWorkout(currentWeek, i);
                const dayType = DAY_TYPES[i];
                const isRest = workout.isRest || isEffectiveRest(i);
                const stat = weekStats.find(s => s.day === i);
                const exercises = workout.exercises?.length || 0;
                const done = stat?.done || 0;
                const pct = exercises > 0 ? Math.round((done / exercises) * 100) : 0;

                return (
                  <View key={i} style={[styles.scheduleRow, isRest && styles.scheduleRowRest]}>
                    <Text style={styles.scheduleIcon}>
                      {workout.dayIcon || dayType?.icon || (isRest ? '😴' : '🥊')}
                    </Text>
                    <View style={styles.scheduleInfo}>
                      <Text style={styles.scheduleDayName}>{day}</Text>
                      <Text style={styles.scheduleWorkoutTitle} numberOfLines={1}>
                        {workout.title || workout.dayLabel || (isRest ? 'Rest & Recovery' : dayType?.label)}
                      </Text>
                    </View>
                    {isRest ? (
                      <View style={styles.recoveryPill}>
                        <Text style={styles.recoveryPillText}>RECOVERY</Text>
                      </View>
                    ) : (
                      <View style={styles.scheduleProgressBox}>
                        <View style={styles.scheduleTrack}>
                          <View
                            style={[
                              styles.scheduleFill,
                              {
                                width: `${pct}%`,
                                backgroundColor: pct === 100 ? THEME.neon : THEME.cyan,
                              },
                            ]}
                          />
                        </View>
                        <Text style={styles.scheduleDoneCount}>{done}/{exercises}</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </>
        )}

        {/* ==================================================================== */}
        {/* TAB 3: HABITS & BODY                                                 */}
        {/* ==================================================================== */}
        {activeTab === 'habits' && (
          <>
            {/* Weight Tracker Component */}
            <WeightTracker />

            {/* Nutrition & Hydration KPI Matrix */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="restaurant" size={17} color={THEME.orange} />
                  <Text style={styles.cardSectionTitle}>Nutrition & Daily Targets</Text>
                </View>
                <Text style={styles.pillTagText}>2:1 Periodization</Text>
              </View>

              <View style={styles.nutriGrid}>
                <View style={styles.nutriTile}>
                  <Text style={[styles.nutriTileVal, { color: THEME.orange }]}>
                    {nutritionSummary.itemsLogged}
                  </Text>
                  <Text style={styles.nutriTileLabel}>Meals Logged</Text>
                  <Text style={styles.nutriTileSub}>This Week</Text>
                </View>

                <View style={styles.nutriTileDivider} />

                <View style={styles.nutriTile}>
                  <Text style={[styles.nutriTileVal, { color: THEME.primary }]}>
                    {customPlan?.targets?.proteinGrams || 93}g
                  </Text>
                  <Text style={styles.nutriTileLabel}>Daily Protein</Text>
                  <Text style={styles.nutriTileSub}>1.5g / kg</Text>
                </View>

                <View style={styles.nutriTileDivider} />

                <View style={styles.nutriTile}>
                  <Text style={[styles.nutriTileVal, { color: THEME.fiber }]}>
                    {customPlan?.targets?.fiberGrams || 21}g
                  </Text>
                  <Text style={styles.nutriTileLabel}>Daily Fiber</Text>
                  <Text style={styles.nutriTileSub}>14g / 1k kcal</Text>
                </View>

                <View style={styles.nutriTileDivider} />

                <View style={styles.nutriTile}>
                  <Text style={[styles.nutriTileVal, { color: '#60a5fa' }]}>
                    {nutritionSummary.avgGlasses}
                  </Text>
                  <Text style={styles.nutriTileLabel}>Avg Water</Text>
                  <Text style={styles.nutriTileSub}>Goal: {customPlan?.targets?.waterGlasses || 12}</Text>
                </View>
              </View>
            </View>

            {/* Weekly Reflections & Star Ratings */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="star" size={17} color={THEME.orange} />
                  <Text style={styles.cardSectionTitle}>Weekly Reflections</Text>
                </View>
                <Text style={styles.pillTagText}>{pastReviews.length} Reviews</Text>
              </View>

              {pastReviews && pastReviews.length > 0 ? (
                pastReviews.map((rev, idx) => (
                  <View key={rev.week || idx} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <Text style={styles.reviewWeek}>Week {rev.week} Review</Text>
                      <Text style={styles.reviewStars}>
                        {'⭐'.repeat(Math.max(1, Math.min(5, rev.rating || 1)))}
                      </Text>
                    </View>
                    {rev.reflection ? (
                      <Text style={styles.reviewReflection}>"{rev.reflection}"</Text>
                    ) : (
                      <Text style={[styles.reviewReflection, { fontStyle: 'italic', color: THEME.textMuted }]}>
                        Rating recorded without written notes.
                      </Text>
                    )}
                  </View>
                ))
              ) : (
                <View style={styles.emptyReviewsBox}>
                  <Ionicons name="sparkles-outline" size={28} color={THEME.textMuted} />
                  <Text style={styles.emptyReviewsText}>
                    No weekly reviews logged yet. Complete Sunday's Weekly Review to track your mental and physical reflection!
                  </Text>
                </View>
              )}
            </View>
          </>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function KpiCard({ icon, color, value, label, sub }) {
  return (
    <View style={styles.kpiCard}>
      <View style={[styles.kpiIconBox, { backgroundColor: color + '1a' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
      {sub ? <Text style={styles.kpiSub}>{sub}</Text> : null}
    </View>
  );
}

function detectMuscleGroup(name = '') {
  const n = String(name).toLowerCase();
  if (n.includes('tricep') || n.includes('skull') || n.includes('pushdown') || n.includes('close-grip') || (n.includes('dip') && !n.includes('chest'))) return 'Triceps';
  if (n.includes('wrist') || n.includes('forearm') || n.includes('reverse curl') || n.includes('hammer curl') || n.includes('zottman') || n.includes('farmer') || n.includes('hang')) return 'Forearms';
  if (n.includes('curl') || n.includes('bicep') || n.includes('chin')) return 'Biceps';
  if (n.includes('chest') || n.includes('bench') || n.includes('fly') || (n.includes('push-up') && !n.includes('pike') && !n.includes('scapular'))) return 'Chest';
  if (n.includes('shoulder') || n.includes('ohp') || n.includes('overhead press') || n.includes('arnold') || n.includes('pike') || n.includes('lateral') || n.includes('face pull') || n.includes('delt') || n.includes('y-t-w')) return 'Shoulders';
  if (n.includes('row') || n.includes('pulldown') || n.includes('pull-up') || n.includes('lat')) return 'Back';
  if (n.includes('squat') || n.includes('lunge') || n.includes('leg') || n.includes('rdl') || n.includes('deadlift') || n.includes('calf') || n.includes('thrust') || n.includes('glute')) return 'Legs';
  if (n.includes('plank') || n.includes('crunch') || n.includes('abs') || n.includes('core') || n.includes('hollow') || n.includes('twist') || n.includes('suitcase')) return 'Core';
  if (n.includes('jump') || n.includes('cardio') || n.includes('boxing') || n.includes('hiit') || n.includes('walk')) return 'Cardio';
  return 'Other';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  headerTitle: {
    color: THEME.text,
    fontSize: FONTS.xl,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
  phaseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.full,
    borderWidth: 1,
    gap: 6,
  },
  phaseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  phaseBadgeText: {
    fontSize: FONTS.xs,
    fontWeight: '700',
  },

  // Segmented Tabs
  segmentWrapper: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 8,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: THEME.panel,
    borderRadius: RADII.full,
    padding: 4,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: RADII.full,
  },
  segmentBtnActive: {
    backgroundColor: THEME.surfaceHighlight,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    ...SHADOWS.sm,
  },
  segmentBtnText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  segmentBtnTextActive: {
    color: '#ffffff',
    fontWeight: '700',
  },

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: 130,
  },
  contentTablet: {
    maxWidth: 720,
    alignSelf: 'center',
    width: '100%',
  },

  // Hero Card
  heroCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    overflow: 'hidden',
    ...SHADOWS.md,
  },
  heroGlow: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: THEME.cyan + '18',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  circularGaugeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularRingTrack: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circularRingActive: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 6,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  circularRingInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPctText: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  heroPctLabel: {
    color: THEME.textSecondary,
    fontSize: 9,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  heroMeta: {
    flex: 1,
  },
  phasePillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  phasePillText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  heroMainTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    marginBottom: 8,
  },
  heroProgressTrack: {
    height: 5,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 3,
    marginBottom: 4,
  },
  heroProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  heroProgressLabel: {
    color: THEME.textMuted,
    fontSize: 10,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.borderSubtle,
  },
  heroStartDate: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
  },

  // 4-KPI Grid
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: SPACING.md,
  },
  kpiCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: 12,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
  },
  kpiIconBox: {
    width: 32,
    height: 32,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  kpiValue: {
    fontSize: FONTS.lg,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  kpiLabel: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: '600',
    marginTop: 2,
  },
  kpiSub: {
    color: THEME.textMuted,
    fontSize: 10,
    marginTop: 1,
  },

  // Common Card
  card: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardSectionTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginBottom: SPACING.sm,
  },
  pillTag: {
    backgroundColor: THEME.panel,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  pillTagText: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },

  // Interactive Activity Matrix
  matrixCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
  },
  matrixColsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingVertical: 12,
    gap: 6,
  },
  matrixColBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: RADII.md,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  matrixColBtnSelected: {
    borderColor: THEME.cyan,
    backgroundColor: THEME.cyan + '14',
  },
  matrixPctLabel: {
    color: THEME.textMuted,
    fontSize: 9,
    fontWeight: '800',
    marginBottom: 6,
  },
  matrixBarTrack: {
    width: 14,
    height: 72,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 7,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    alignItems: 'center',
    marginBottom: 8,
  },
  matrixBarFill: {
    width: '100%',
    borderRadius: 7,
  },
  matrixRestDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.textMuted,
    marginBottom: 8,
  },
  matrixDayBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matrixDayBadgeSelected: {
    backgroundColor: THEME.cyan,
  },
  matrixDayText: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
  },
  matrixDayTextSelected: {
    color: THEME.background,
    fontWeight: '800',
  },

  // Day Inspector Panel
  dayInspectorCard: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  dayInspectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dayInspectorIcon: {
    fontSize: 22,
  },
  dayInspectorTitle: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  dayInspectorSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.sm,
    borderWidth: 1,
  },
  statusPillRest: {
    backgroundColor: THEME.panel,
    borderColor: THEME.border,
  },
  statusPillDone: {
    backgroundColor: THEME.neon + '22',
    borderColor: THEME.neon,
  },
  statusPillProgress: {
    backgroundColor: THEME.cyan + '22',
    borderColor: THEME.cyan,
  },
  statusPillText: {
    color: THEME.text,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  inspectorProgressTrack: {
    height: 4,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 2,
    marginTop: 10,
  },
  inspectorProgressFill: {
    height: '100%',
    borderRadius: 2,
  },

  // Roadmap
  phaseStepCount: {
    color: THEME.cyan,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
  roadmapPhaseCard: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  roadmapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  roadmapPhaseBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roadmapPhaseBadgeText: {
    color: THEME.background,
    fontSize: 11,
    fontWeight: '800',
  },
  roadmapPhaseName: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  roadmapWeeksText: {
    color: THEME.textMuted,
    fontSize: 10,
  },
  roadmapStatusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.full,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  roadmapStatusTagDone: {
    backgroundColor: THEME.neon + '1a',
    borderColor: THEME.neon,
  },
  roadmapStatusTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: THEME.textMuted,
    letterSpacing: 0.5,
  },
  roadmapFocusText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    lineHeight: 16,
  },

  // Volume & Overload
  volumeMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 12,
  },
  volumeMetricBox: {
    alignItems: 'center',
    flex: 1,
  },
  volumeMetricValue: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  volumeMetricUnit: {
    fontSize: FONTS.sm,
    fontWeight: 'normal',
    color: THEME.textSecondary,
  },
  volumeMetricLabel: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: '700',
    marginTop: 2,
  },
  volumeMetricSub: {
    color: THEME.textMuted,
    fontSize: 10,
    marginTop: 1,
  },
  volumeDivider: {
    width: 1,
    height: 44,
    backgroundColor: THEME.border,
  },
  overloadStageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.panel,
    padding: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
    marginTop: 6,
  },
  overloadStageText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    flex: 1,
    lineHeight: 16,
  },

  // Muscle Splits
  muscleList: {
    gap: 10,
  },
  muscleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  muscleInfo: {
    width: 80,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  muscleColorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  muscleName: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  muscleBarContainer: {
    flex: 1,
  },
  muscleBarTrack: {
    height: 6,
    backgroundColor: THEME.surfaceHighlight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  muscleBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  musclePctText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '700',
    width: 60,
    textAlign: 'right',
  },

  // Schedule Rows
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: THEME.border,
    gap: 10,
  },
  scheduleRowRest: {
    opacity: 0.7,
  },
  scheduleIcon: {
    fontSize: 18,
    width: 24,
    textAlign: 'center',
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleDayName: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  scheduleWorkoutTitle: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  recoveryPill: {
    backgroundColor: THEME.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  recoveryPillText: {
    color: THEME.textMuted,
    fontSize: 9,
    fontWeight: '800',
  },
  scheduleProgressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: 90,
  },
  scheduleTrack: {
    flex: 1,
    height: 4,
    backgroundColor: THEME.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  scheduleFill: {
    height: '100%',
    borderRadius: 2,
  },
  scheduleDoneCount: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    width: 30,
    textAlign: 'right',
  },

  // Nutrition Grid
  nutriGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
  },
  nutriTile: {
    alignItems: 'center',
    flex: 1,
  },
  nutriTileVal: {
    fontSize: 24,
    fontWeight: '800',
  },
  nutriTileLabel: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: '700',
    marginTop: 2,
  },
  nutriTileSub: {
    color: THEME.textMuted,
    fontSize: 10,
    marginTop: 1,
  },
  nutriTileDivider: {
    width: 1,
    height: 40,
    backgroundColor: THEME.border,
  },

  // Reviews
  reviewCard: {
    backgroundColor: THEME.panel,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reviewWeek: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  reviewStars: {
    fontSize: 13,
  },
  reviewReflection: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    lineHeight: 18,
  },
  emptyReviewsBox: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  emptyReviewsText: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 20,
  },
});
