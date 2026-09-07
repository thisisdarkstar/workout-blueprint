import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { PHASES, DAYS, DAY_TYPES, getPhase } from '../data/workoutData';

const DAY_ABBR = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function DayPillItem({ abbr, di, isSelected, isToday, hasCompletion, phaseColor, onPress }) {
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
          isSelected && { backgroundColor: phaseColor, borderColor: phaseColor },
          !isSelected && isToday && { borderColor: phaseColor + '88' },
          di === 6 && !isSelected && styles.dayPillRest,
        ]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text style={[styles.dayAbbr, isSelected && styles.dayAbbrSelected]}>
          {abbr}
        </Text>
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
    weekCompletionDays, getEffectivePhases,
  } = useApp();
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const dayScrollRef = useRef(null);

  const effectivePhases = getEffectivePhases();
  const phase = getPhase(currentWeek);
  const phaseInfo = effectivePhases[phase] || PHASES[phase];
  const dayInfo = DAY_TYPES[currentDay];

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

  // Scroll day strip to selected day
  useEffect(() => {
    dayScrollRef.current?.scrollTo({ x: currentDay * 48, animated: true });
  }, [currentDay]);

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
          <View style={[styles.phaseBadge, { backgroundColor: phaseInfo.color + '22', borderColor: phaseInfo.color + '44' }]}>
            <Text style={[styles.phaseText, { color: phaseInfo.color }]}>
              {phaseInfo.name} · {phaseInfo.focus}
            </Text>
          </View>
          {!isOnToday && (
            <TouchableOpacity style={styles.todayChip} onPress={() => goToToday()}>
              <Ionicons name="today-outline" size={12} color={THEME.neon} />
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
            <Text style={styles.weekText}>Week {currentWeek} of {totalWeeks}</Text>
            <View style={styles.dayTypeRow}>
              <Text style={styles.dayTypeIcon}>{dayInfo.icon}</Text>
              <Text style={styles.dayTypeText}>{dayInfo.label}</Text>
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
              hasCompletion={weekCompletionDays.has(di)}
              phaseColor={phaseInfo.color}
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
              <Text style={styles.modalTitle}>Jump to Week</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {Array.from({ length: totalWeeks }, (_, wi) => {
                const w = wi + 1;
                const ph = getPhase(w);
                const phColor = effectivePhases[ph]?.color || PHASES[ph].color;
                const phName = effectivePhases[ph]?.name || PHASES[ph].name;
                return (
                  <TouchableOpacity
                    key={w}
                    style={[styles.calWeekRow, w === currentWeek && { backgroundColor: phColor + '18', borderColor: phColor + '44' }]}
                    onPress={() => { Haptics.selectionAsync(); navigateToDay(w, currentDay); setModalVisible(false); }}
                  >
                    <View style={[styles.calWeekDot, { backgroundColor: phColor }]} />
                    <Text style={[styles.calWeekLabel, { color: w === currentWeek ? phColor : THEME.text }]}>
                      Week {w}
                    </Text>
                    <Text style={styles.calWeekPhase}>{phName}</Text>
                    {w === currentWeek && (
                      <Ionicons name="checkmark" size={16} color={phColor} />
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
  container: { backgroundColor: THEME.panel, borderBottomWidth: 1, borderBottomColor: THEME.border },
  topRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingTop: SPACING.sm, gap: 8 },
  phaseBadge: { flex: 1, borderRadius: 8, borderWidth: 1, paddingVertical: 5, paddingHorizontal: 10 },
  phaseText: { fontSize: FONTS.xs, fontWeight: '600' },
  todayChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
    backgroundColor: THEME.neon + '18', borderWidth: 1, borderColor: THEME.neon + '55',
  },
  todayChipText: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: '700' },
  gearBtn: { padding: 4 },

  weekRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.xs, paddingVertical: 4 },
  weekNavBtn: { padding: 10 },
  navBtnDisabled: { opacity: 0.3 },
  weekLabel: { flex: 1, alignItems: 'center' },
  weekText: { color: THEME.textSecondary, fontSize: FONTS.xs },
  dayTypeRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  dayTypeIcon: { fontSize: 14 },
  dayTypeText: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '700' },

  dayStrip: { paddingHorizontal: SPACING.sm, paddingVertical: 8, gap: 6 },
  dayPill: {
    width: 42, height: 52, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border, gap: 4,
  },
  dayPillRest: { backgroundColor: THEME.border + '33' },
  dayAbbr: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  dayAbbrSelected: { color: THEME.background, fontWeight: '800' },
  completionDot: { width: 5, height: 5, borderRadius: 3 },
  completionDotSelected: { width: 5, height: 5, borderRadius: 3, backgroundColor: THEME.background + 'aa' },

  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: SPACING.md, maxHeight: '70%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  modalTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  calWeekRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12,
    borderRadius: 10, marginBottom: 6, borderWidth: 1, borderColor: 'transparent',
  },
  calWeekDot: { width: 8, height: 8, borderRadius: 4 },
  calWeekLabel: { fontSize: FONTS.md, fontWeight: '600', flex: 1 },
  calWeekPhase: { color: THEME.textSecondary, fontSize: FONTS.xs },
});
