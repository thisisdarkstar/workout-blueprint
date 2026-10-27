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
  const scaleAnim = useRef(new Animated.Value(isSelected ? 1.04 : 0.96)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isSelected ? 1.04 : 0.96,
      friction: 6,
      tension: 120,
      useNativeDriver: true,
    }).start();
  }, [isSelected]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.dayPill,
          { width: pillWidth },
          isSelected && { backgroundColor: phaseColor, borderColor: phaseColor, elevation: 4 },
          !isSelected && isToday && { borderColor: phaseColor + '88', borderWidth: 1.5 },
          isRest && !isSelected && styles.dayPillRest,
        ]}
        onPress={onPress}
        activeOpacity={0.75}
      >
        <Text style={[styles.dayAbbr, isSelected && styles.dayAbbrSelected]}>
          {abbr}
        </Text>
        {isRest && !isSelected ? (
          <Text style={styles.restIndicatorText}>REST</Text>
        ) : hasCompletion ? (
          <View style={[styles.completionDot, isSelected ? styles.completionDotSelected : { backgroundColor: THEME.emerald }]} />
        ) : (
          <View style={{ width: 4, height: 4 }} />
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
  const calculatedPillWidth = Math.max(42, Math.min(50, Math.floor((windowWidth - 32 - 36) / 7)));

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
        {/* Sleek unified header bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={[styles.phaseCapsule, { backgroundColor: phaseInfo.color + '14', borderColor: phaseInfo.color + '33' }]}
            onPress={() => setModalVisible(true)}
            activeOpacity={0.7}
          >
            <View style={[styles.phaseDot, { backgroundColor: phaseInfo.color }]} />
            <Text style={[styles.phaseNameText, { color: phaseInfo.color }]}>
              {phaseInfo.name}
            </Text>
            <Ionicons name="chevron-down" size={12} color={phaseInfo.color} style={{ marginLeft: 2 }} />
          </TouchableOpacity>

          <View style={styles.weekNavigator}>
            <TouchableOpacity
              onPress={prevWeek}
              disabled={currentWeek === 1}
              style={[styles.weekArrow, currentWeek === 1 && styles.arrowDisabled]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="chevron-back" size={16} color={currentWeek === 1 ? THEME.textMuted : THEME.neon} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setModalVisible(true)} activeOpacity={0.7}>
              <Text style={styles.weekTitleText}>
                Week {currentWeek} <Text style={styles.weekTotalText}>/ {totalWeeks}</Text>
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={nextWeek}
              disabled={currentWeek === totalWeeks}
              style={[styles.weekArrow, currentWeek === totalWeeks && styles.arrowDisabled]}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="chevron-forward" size={16} color={currentWeek === totalWeeks ? THEME.textMuted : THEME.neon} />
            </TouchableOpacity>
          </View>

          <View style={styles.headerRight}>
            {!isOnToday && (
              <TouchableOpacity style={styles.todayChip} onPress={() => goToToday()}>
                <Text style={styles.todayChipText}>Today</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.gearBtn} onPress={() => navigation.navigate('Settings')}>
              <Ionicons name="settings-outline" size={19} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>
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
    paddingBottom: 4,
    ...SHADOWS.sm,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 6,
  },
  phaseCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  phaseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  phaseNameText: {
    fontSize: FONTS.xs,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  weekNavigator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  weekArrow: {
    padding: 4,
  },
  arrowDisabled: {
    opacity: 0.25,
  },
  weekTitleText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  weekTotalText: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
    fontWeight: '500',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  todayChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    backgroundColor: THEME.neon + '16',
    borderWidth: 1,
    borderColor: THEME.neon + '44',
  },
  todayChipText: {
    color: THEME.neon,
    fontSize: 11,
    fontWeight: '700',
  },
  gearBtn: {
    padding: 4,
  },

  dayStrip: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    gap: 6,
    justifyContent: 'center',
  },
  dayPill: {
    height: 48,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    gap: 2,
  },
  dayPillRest: {
    backgroundColor: THEME.panel,
    borderColor: THEME.borderSubtle,
  },
  dayAbbr: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
  dayAbbrSelected: {
    color: '#090b0e',
    fontWeight: '800',
  },
  restIndicatorText: {
    color: THEME.textMuted,
    fontSize: 7.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  completionDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  completionDotSelected: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#090b0e',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: '#000000cc',
    justifyContent: 'flex-end',
  },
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
  modalTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: 'bold',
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
    borderRadius: RADII.sm,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
    backgroundColor: THEME.card,
  },
  calWeekDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  calWeekLabel: {
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  calWeekSub: {
    color: THEME.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  calWeekPhase: {
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
});
