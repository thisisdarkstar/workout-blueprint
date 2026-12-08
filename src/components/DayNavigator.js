import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { PHASES, getPhase } from '../data/workoutData';
import { getDietPeriodization, PROGRESSION_WAVES } from '../utils/planGenerator';

const DAY_ABBR = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function getSplitTag(daySlot, isRest) {
  if (isRest) return 'Rest';
  const t = String(daySlot?.type || '').toLowerCase();
  if (t.startsWith('push')) return 'Push';
  if (t.startsWith('pull')) return 'Pull';
  if (t.startsWith('legs') || t.startsWith('lower')) return 'Legs';
  if (t.startsWith('upper')) return 'Upp';
  if (t.startsWith('fullbody')) return 'Full';
  if (t.startsWith('boxing')) return 'Box';
  return 'Train';
}

function DayPillItem({ abbr, splitTag, isSelected, isToday, isRest, hasCompletion, onPress }) {
  const scaleAnim = useRef(new Animated.Value(isSelected ? 1 : 0.97)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isSelected ? 1 : 0.97,
      friction: 8,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [isSelected]);

  return (
    <Animated.View style={[styles.dayPillWrap, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={[
          styles.dayPill,
          isSelected && styles.dayPillSelected,
          !isSelected && isToday && styles.dayPillToday,
          isRest && !isSelected && styles.dayPillRest,
        ]}
        onPress={onPress}
        activeOpacity={0.75}
      >
        <Text style={[
          styles.dayAbbr,
          isSelected && styles.dayAbbrSelected,
          isRest && !isSelected && { color: THEME.textMuted },
        ]}>
          {abbr}
        </Text>

        {hasCompletion ? (
          <View style={[
            styles.completionDot,
            { backgroundColor: isSelected ? '#08090d' : THEME.emerald },
          ]} />
        ) : (
          <Text
            style={[
              styles.splitMiniText,
              isSelected && styles.splitMiniTextSelected,
              isRest && !isSelected && { color: THEME.textMuted, opacity: 0.7 },
            ]}
            numberOfLines={1}
          >
            {splitTag}
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function DayNavigator() {
  const {
    currentWeek, currentDay, totalWeeks,
    navigateToDay, goToToday, startDate,
    weekCompletionDays, getEffectivePhases,
    customPlan, isEffectiveRest, userProfile,
  } = useApp();
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);

  const effectivePhases = getEffectivePhases();
  const phase = getPhase(currentWeek);
  const phaseInfo = effectivePhases[phase] || PHASES[phase];

  const activeGoal = userProfile?.goal || customPlan?.profile?.goal || 'loss';
  const weekInPhase = ((currentWeek - 1) % 4) + 1;
  const progressionWave = PROGRESSION_WAVES[weekInPhase] || PROGRESSION_WAVES[1];
  const dietPeriodization = useMemo(() => getDietPeriodization(currentWeek, activeGoal), [currentWeek, activeGoal]);

  const todayDay = (new Date().getDay() + 6) % 7;
  const isOnToday = currentDay === todayDay && (() => {
    if (!startDate) return true;
    const [y, mo, d] = startDate.split('-').map(Number);
    const startLocal = new Date(y, mo - 1, d);
    const now = new Date();
    const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((todayLocal - startLocal) / (1000 * 60 * 60 * 24));
    const todayWeek = Math.min(Math.max(Math.floor(diff / 7) + 1, 1), 16);
    return currentWeek === todayWeek;
  })();

  function prevWeek() {
    if (currentWeek > 1) navigateToDay(currentWeek - 1, currentDay);
  }
  function nextWeek() {
    if (currentWeek < totalWeeks) navigateToDay(currentWeek + 1, currentDay);
  }

  const schedule = customPlan?.weeklySchedule || [];

  return (
    <>
      <View style={styles.container}>
        {/* Minimal header row */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={[styles.phaseCapsule, { borderColor: phaseInfo.color + '30' }]}
            onPress={() => setModalVisible(true)}
            activeOpacity={0.7}
          >
            <View style={[styles.phaseDot, { backgroundColor: phaseInfo.color }]} />
            <Text style={[styles.phaseNameText, { color: phaseInfo.color }]}>
              Ph {phase}
            </Text>
          </TouchableOpacity>

          <View style={styles.weekNavigator}>
            <TouchableOpacity
              onPress={prevWeek}
              disabled={currentWeek === 1}
              style={[styles.weekArrow, currentWeek === 1 && styles.arrowDisabled]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="chevron-back" size={16} color={currentWeek === 1 ? THEME.textMuted : THEME.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              activeOpacity={0.7}
              style={styles.weekTitleWrap}
            >
              <Text style={styles.weekTitleText}>
                Week {currentWeek}
                <Text style={styles.weekTotalText}>/{totalWeeks}</Text>
              </Text>
              <View style={styles.waveSubRow}>
                <Text style={styles.waveSubText}>{progressionWave.label}</Text>
                <Text style={styles.waveDot}>·</Text>
                <Text style={[styles.dietSubText, { color: dietPeriodization.tagColor }]}>
                  {dietPeriodization.isMaintenance ? 'Refeed' : 'Deficit'}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={nextWeek}
              disabled={currentWeek === totalWeeks}
              style={[styles.weekArrow, currentWeek === totalWeeks && styles.arrowDisabled]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="chevron-forward" size={16} color={currentWeek === totalWeeks ? THEME.textMuted : THEME.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.headerRight}>
            {!isOnToday && (
              <TouchableOpacity style={styles.todayChip} onPress={() => goToToday()}>
                <Text style={styles.todayChipText}>Today</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.gearBtn}
              onPress={() => navigation.navigate('Settings')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="options-outline" size={18} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Perfectly balanced 7-day bar */}
        <View style={styles.dayStrip}>
          {DAY_ABBR.map((abbr, di) => {
            const isRest = isEffectiveRest ? isEffectiveRest(di) : di === 6;
            const splitTag = getSplitTag(schedule[di], isRest);
            return (
              <DayPillItem
                key={di}
                abbr={abbr}
                splitTag={splitTag}
                isSelected={di === currentDay}
                isToday={di === todayDay && isOnToday}
                isRest={isRest}
                hasCompletion={weekCompletionDays.has(di)}
                onPress={() => {
                  Haptics.selectionAsync();
                  navigateToDay(currentWeek, di);
                }}
              />
            );
          })}
        </View>
      </View>

      {/* Program Timeline Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Program Timeline</Text>
                <Text style={styles.modalSub}>16-Week Periodization · 2:1 Nutrition Cycles</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {Array.from({ length: totalWeeks }, (_, wi) => {
                const w = wi + 1;
                const ph = getPhase(w);
                const phColor = effectivePhases[ph]?.color || PHASES[ph].color;
                const phName = effectivePhases[ph]?.name || PHASES[ph].name;
                const wInPh = ((w - 1) % 4) + 1;
                const wWave = PROGRESSION_WAVES[wInPh];
                const wDiet = getDietPeriodization(w, activeGoal);
                const isSelected = w === currentWeek;

                return (
                  <TouchableOpacity
                    key={w}
                    style={[
                      styles.calWeekRow,
                      isSelected && { backgroundColor: phColor + '12', borderColor: phColor + '44' },
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      navigateToDay(w, currentDay);
                      setModalVisible(false);
                    }}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.calWeekDot, { backgroundColor: phColor }]} />
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={[styles.calWeekLabel, isSelected && { color: phColor }]}>
                          Week {w}
                        </Text>
                        <View style={[styles.microBadge, { backgroundColor: wDiet.tagColor + '16' }]}>
                          <Text style={[styles.microBadgeText, { color: wDiet.tagColor }]}>
                            {wDiet.shortTag}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.calWeekSub} numberOfLines={1}>
                        {wWave.label} ({wWave.rpe}) · {phName}
                      </Text>
                    </View>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={18} color={phColor} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: THEME.background,
    borderBottomWidth: 1,
    borderBottomColor: THEME.borderSubtle,
    paddingBottom: 10,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 10,
  },
  phaseCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    backgroundColor: THEME.card,
    borderWidth: 1,
  },
  phaseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  phaseNameText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  weekNavigator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  weekArrow: {
    padding: 4,
  },
  arrowDisabled: {
    opacity: 0.25,
  },
  weekTitleWrap: {
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  weekTitleText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  weekTotalText: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
    fontWeight: '500',
  },
  waveSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 1,
  },
  waveSubText: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '500',
  },
  waveDot: {
    color: THEME.textMuted,
    fontSize: 10,
  },
  dietSubText: {
    fontSize: 10,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    backgroundColor: THEME.primary + '18',
  },
  todayChipText: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  gearBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dayStrip: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.md,
    gap: 6,
  },
  dayPillWrap: {
    flex: 1,
  },
  dayPill: {
    height: 48,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    gap: 3,
  },
  dayPillSelected: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },
  dayPillToday: {
    borderColor: THEME.primary + '77',
  },
  dayPillRest: {
    backgroundColor: THEME.panel,
    borderColor: THEME.borderSubtle,
  },
  dayAbbr: {
    color: THEME.text,
    fontSize: 12,
    fontWeight: '700',
  },
  dayAbbrSelected: {
    color: '#08090d',
    fontWeight: '800',
  },
  splitMiniText: {
    color: THEME.textMuted,
    fontSize: 8.5,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  splitMiniTextSelected: {
    color: 'rgba(8, 9, 13, 0.78)',
    fontWeight: '700',
  },
  completionDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: THEME.panel,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.md,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '700',
  },
  modalSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  calWeekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADII.md,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    backgroundColor: THEME.card,
  },
  calWeekDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  calWeekLabel: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  microBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  microBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },
  calWeekSub: {
    color: THEME.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
});
