import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, Animated, useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { PHASES, DAY_TYPES, getPhase } from '../data/workoutData';

const DAY_ABBR = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function DayPillItem({ abbr, di, isSelected, isToday, isRest, hasCompletion, phaseColor, pillWidth, onPress }) {
  const scaleAnim = useRef(new Animated.Value(isSelected ? 1.05 : 0.94)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isSelected ? 1.05 : 0.94,
      friction: 5,
      tension: 110,
      useNativeDriver: true,
    }).start();
  }, [isSelected]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.dayPill,
          { width: pillWidth },
          isSelected && { backgroundColor: phaseColor, borderColor: phaseColor },
          !isSelected && isToday && { borderColor: phaseColor + '88', borderWidth: 1.5 },
          isRest && !isSelected && styles.dayPillRest,
        ]}
        onPress={onPress}
        activeOpacity={0.75}
      >
        <Text style={[styles.dayAbbr, isSelected && styles.dayAbbrSelected]}>
          {abbr}
        </Text>
        {isRest && !isSelected && (
          <Text style={styles.restIndicatorText}>REST</Text>
        )}
        {hasCompletion && !isSelected && (
          <View style={[styles.completionDot, { backgroundColor: phaseColor }]} />
        )}
        {isSelected && hasCompletion && (
          <View style={styles.completionDotSelected} />
        )}
        {isSelected && !hasCompletion && (
          <View style={{ width: 5, height: 5 }} />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function DayNavigator() {
  const {
    currentWeek, currentDay, totalWeeks,
    navigateToDay, goToToday, startDate,
    weekCompletionDays, getEffectivePhases, getEffectiveWorkout,
    customPlan, isEffectiveRest,
  } = useApp();
  const navigation = useNavigation();
  const { width: windowWidth } = useWindowDimensions();
  const [modalVisible, setModalVisible] = useState(false);
  const dayScrollRef = useRef(null);

  const effectivePhases = getEffectivePhases();
  const phase = getPhase(currentWeek);
  const phaseInfo = effectivePhases[phase] || PHASES[phase];
  const workoutInfo = getEffectiveWorkout(currentWeek, currentDay);

  // Derive active day label and icon dynamically
  const activeDaySchedule = customPlan?.weeklySchedule?.[currentDay];
  const activeDayLabel = workoutInfo?.title || activeDaySchedule?.label || DAY_TYPES[currentDay]?.label;
  const activeDayIcon = activeDaySchedule?.icon || (workoutInfo?.isRest ? '😴' : '💪');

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

  // Dynamically calculate pill width based on window width
  const calculatedPillWidth = Math.max(42, Math.min(52, Math.floor((windowWidth - 32 - 36) / 7)));

  // Center day strip on selected day
  useEffect(() => {
    dayScrollRef.current?.scrollTo({ x: currentDay * (calculatedPillWidth + 6), animated: true });
  }, [currentDay, calculatedPillWidth]);

  function prevWeek() {
    if (currentWeek > 1) navigateToDay(currentWeek - 1, currentDay);
  }
  function nextWeek() {
    if (currentWeek < totalWeeks) navigateToDay(currentWeek + 1, currentDay);
  }

  return (
    <>
      <View style={styles.container}>
        {/* Top row: phase badge + today chip + gear */}
        <View style={styles.topRow}>
          <View style={[styles.phaseBadge, { backgroundColor: phaseInfo.color + '18', borderColor: phaseInfo.color + '44' }]}>
            <Text style={[styles.phaseText, { color: phaseInfo.color }]}>
              {phaseInfo.name} · {phaseInfo.focus}
            </Text>
          </View>
          {!isOnToday && (
            <TouchableOpacity style={styles.todayChip} onPress={() => goToToday()}>
              <Ionicons name="today-outline" size={13} color={THEME.neon} />
              <Text style={styles.todayChipText}>Today</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.gearBtn} onPress={() => navigation.navigate('Settings')}>
            <Ionicons name="settings-outline" size={20} color={THEME.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Week navigation row */}
        <View style={styles.weekRow}>
          <TouchableOpacity
            onPress={prevWeek}
            disabled={currentWeek === 1}
            style={[styles.weekNavBtn, currentWeek === 1 && styles.navBtnDisabled]}
          >
            <Ionicons name="chevron-back" size={18} color={THEME.neon} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.weekLabel} onPress={() => setModalVisible(true)}>
            <Text style={styles.weekText}>
              Week {currentWeek} of {totalWeeks}
              {workoutInfo?.weekInPhase ? ` · W${workoutInfo.weekInPhase}/4 ${workoutInfo.progressionLabel || ''}`.trimEnd() : ''}
            </Text>
            <View style={styles.dayTypeRow}>
              <Text style={styles.dayTypeIcon}>{activeDayIcon}</Text>
              <Text style={styles.dayTypeText} numberOfLines={1}>{activeDayLabel}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={nextWeek}
            disabled={currentWeek === totalWeeks}
            style={[styles.weekNavBtn, currentWeek === totalWeeks && styles.navBtnDisabled]}
          >
            <Ionicons name="chevron-forward" size={18} color={THEME.neon} />
          </TouchableOpacity>
        </View>

        {/* Horizontal day strip */}
        <ScrollView
          ref={dayScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.dayStrip}
        >
          {DAY_ABBR.map((abbr, di) => (
            <DayPillItem
              key={di}
              abbr={abbr}
              di={di}
              isSelected={di === currentDay}
              isToday={di === todayDay && isOnToday}
              isRest={isEffectiveRest ? isEffectiveRest(di) : di === 6}
              hasCompletion={weekCompletionDays.has(di)}
              phaseColor={phaseInfo.color}
              pillWidth={calculatedPillWidth}
              onPress={() => {
                Haptics.selectionAsync();
                navigateToDay(currentWeek, di);
              }}
            />
          ))}
        </ScrollView>
      </View>

      {/* Calendar modal for week jumping */}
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
                <Text style={styles.modalTitle}>Jump to Week</Text>
                <Text style={styles.modalSub}>16-Week Periodization Program</Text>
              </View>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {Array.from({ length: totalWeeks }, (_, wi) => {
                const w = wi + 1;
                const ph = getPhase(w);
                const phColor = effectivePhases[ph]?.color || PHASES[ph].color;
                const phName = effectivePhases[ph]?.name || PHASES[ph].name;
                const phFocus = effectivePhases[ph]?.focus || PHASES[ph].focus;
                return (
                  <TouchableOpacity
                    key={w}
                    style={[styles.calWeekRow, w === currentWeek && { backgroundColor: phColor + '18', borderColor: phColor + '55' }]}
                    onPress={() => { Haptics.selectionAsync(); navigateToDay(w, currentDay); setModalVisible(false); }}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.calWeekDot, { backgroundColor: phColor }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.calWeekLabel, { color: w === currentWeek ? phColor : THEME.text }]}>
                        Week {w}
                      </Text>
                      <Text style={styles.calWeekSub} numberOfLines={1}>{phFocus}</Text>
                    </View>
                    <Text style={[styles.calWeekPhase, { color: phColor }]}>{phName}</Text>
                    {w === currentWeek && (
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
    backgroundColor: THEME.panel,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
    ...SHADOWS.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    gap: 8,
  },
  phaseBadge: {
    flex: 1,
    borderRadius: RADII.sm,
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  phaseText: {
    fontSize: FONTS.xs,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  todayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.sm,
    backgroundColor: THEME.neon + '18',
    borderWidth: 1,
    borderColor: THEME.neon + '55',
  },
  todayChipText: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: '700' },
  gearBtn: { padding: 6 },

  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xs,
    paddingVertical: 4,
  },
  weekNavBtn: { padding: 10 },
  navBtnDisabled: { opacity: 0.3 },
  weekLabel: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  weekText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '500' },
  dayTypeRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  dayTypeIcon: { fontSize: 14 },
  dayTypeText: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '700' },

  dayStrip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 8,
    gap: 6,
    justifyContent: 'center',
  },
  dayPill: {
    height: 54,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
    gap: 3,
  },
  dayPillRest: {
    backgroundColor: THEME.panel,
    borderStyle: 'dashed',
  },
  dayAbbr: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '700' },
  dayAbbrSelected: { color: THEME.background, fontWeight: '800' },
  restIndicatorText: { color: THEME.textMuted, fontSize: 8, fontWeight: '800', letterSpacing: 0.5 },
  completionDot: { width: 5, height: 5, borderRadius: 3 },
  completionDotSelected: { width: 5, height: 5, borderRadius: 3, backgroundColor: THEME.background + 'cc' },

  modalOverlay: { flex: 1, backgroundColor: '#000000cc', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: THEME.panel,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.md,
    maxHeight: '75%',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  modalTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  modalSub: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  closeBtn: { padding: 4 },
  calWeekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: RADII.sm,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
    backgroundColor: THEME.card,
  },
  calWeekDot: { width: 8, height: 8, borderRadius: 4 },
  calWeekLabel: { fontSize: FONTS.md, fontWeight: '700' },
  calWeekSub: { color: THEME.textMuted, fontSize: 11, marginTop: 1 },
  calWeekPhase: { fontSize: FONTS.xs, fontWeight: '600' },
});
