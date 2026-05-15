import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { PHASES, DAYS, DAY_TYPES, getPhase, getPhaseColor } from '../data/workoutData';

export default function DayNavigator() {
  const { currentWeek, currentDay, totalWeeks, navigateToDay, goToToday, startDate } = useApp();
  const [modalVisible, setModalVisible] = useState(false);

  const phase = getPhase(currentWeek);
  const phaseInfo = PHASES[phase];
  const dayInfo = DAY_TYPES[currentDay];

  // Compute today's actual week/day to know if user is on today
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

  function prevDay() {
    if (currentDay > 0) {
      navigateToDay(currentWeek, currentDay - 1);
    } else if (currentWeek > 1) {
      navigateToDay(currentWeek - 1, 6);
    }
  }

  function nextDay() {
    if (currentDay < 6) {
      navigateToDay(currentWeek, currentDay + 1);
    } else if (currentWeek < totalWeeks) {
      navigateToDay(currentWeek + 1, 0);
    }
  }

  return (
    <>
      <View style={styles.container}>
        {/* Phase Badge + Today chip row */}
        <View style={styles.topRow}>
          <View style={[styles.phaseBadge, { backgroundColor: phaseInfo.color + '22', borderColor: phaseInfo.color + '44' }]}>
            <Text style={[styles.phaseText, { color: phaseInfo.color }]}>
              {phaseInfo.name} • {phaseInfo.focus}
            </Text>
          </View>
          {!isOnToday && (
            <TouchableOpacity style={styles.todayChip} onPress={() => goToToday()}>
              <Ionicons name="today-outline" size={12} color={THEME.neon} />
              <Text style={styles.todayChipText}>Today</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Navigation Row */}
        <View style={styles.navRow}>
          <TouchableOpacity
            onPress={prevDay}
            disabled={currentWeek === 1 && currentDay === 0}
            style={[styles.navBtn, (currentWeek === 1 && currentDay === 0) && styles.navBtnDisabled]}
          >
            <Ionicons name="chevron-back" size={20} color={THEME.neon} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.centerBlock} onPress={() => setModalVisible(true)}>
            <Text style={styles.weekLabel}>Week {currentWeek} of {totalWeeks}</Text>
            <Text style={styles.dayLabel}>{DAYS[currentDay]}</Text>
            <View style={styles.dayTypeRow}>
              <Text style={styles.dayTypeIcon}>{dayInfo.icon}</Text>
              <Text style={styles.dayTypeText}>{dayInfo.label}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={nextDay}
            disabled={currentWeek === totalWeeks && currentDay === 6}
            style={[styles.navBtn, (currentWeek === totalWeeks && currentDay === 6) && styles.navBtnDisabled]}
          >
            <Ionicons name="chevron-forward" size={20} color={THEME.neon} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Calendar Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Jump to Day</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {Array.from({ length: totalWeeks }, (_, wi) => {
                const w = wi + 1;
                const ph = getPhase(w);
                const phColor = PHASES[ph].color;
                return (
                  <View key={w} style={styles.calWeek}>
                    <Text style={[styles.calWeekLabel, { color: phColor }]}>Week {w}</Text>
                    <View style={styles.calDays}>
                      {DAYS.map((day, di) => {
                        const isSelected = w === currentWeek && di === currentDay;
                        return (
                          <TouchableOpacity
                            key={di}
                            style={[
                              styles.calDay,
                              isSelected && { backgroundColor: THEME.neon },
                              di === 6 && styles.calDayRest,
                            ]}
                            onPress={() => {
                              navigateToDay(w, di);
                              setModalVisible(false);
                            }}
                          >
                            <Text style={[styles.calDayText, isSelected && styles.calDayTextSelected]}>
                              {day.slice(0, 2)}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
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
  container: { backgroundColor: THEME.panel, borderBottomWidth: 1, borderBottomColor: THEME.border, paddingBottom: SPACING.sm },
  topRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: SPACING.md, marginTop: SPACING.sm, gap: 8 },
  phaseBadge: { flex: 1, borderRadius: 8, borderWidth: 1, padding: 6, alignItems: 'center' },
  phaseText: { fontSize: FONTS.xs, fontWeight: '600' },
  todayChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
    backgroundColor: THEME.neon + '18', borderWidth: 1, borderColor: THEME.neon + '55',
  },
  todayChipText: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: '700' },
  navRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.sm },
  navBtn: { padding: 12 },
  navBtnDisabled: { opacity: 0.3 },
  centerBlock: { flex: 1, alignItems: 'center', paddingVertical: SPACING.sm },
  weekLabel: { color: THEME.textSecondary, fontSize: FONTS.xs },
  dayLabel: { color: THEME.text, fontSize: FONTS.xl, fontWeight: 'bold', marginVertical: 2 },
  dayTypeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dayTypeIcon: { fontSize: 14 },
  dayTypeText: { color: THEME.textSecondary, fontSize: FONTS.sm },
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: SPACING.md, maxHeight: '75%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  modalTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  calWeek: { marginBottom: SPACING.sm },
  calWeekLabel: { fontSize: FONTS.xs, fontWeight: '600', marginBottom: 4, paddingLeft: 2 },
  calDays: { flexDirection: 'row', gap: 4 },
  calDay: { flex: 1, aspectRatio: 1, borderRadius: 6, backgroundColor: THEME.card, alignItems: 'center', justifyContent: 'center' },
  calDayRest: { backgroundColor: THEME.border + '55' },
  calDayText: { color: THEME.textSecondary, fontSize: 10, fontWeight: '600' },
  calDayTextSelected: { color: THEME.background, fontWeight: 'bold' },
});
