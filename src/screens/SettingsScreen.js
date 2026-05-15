import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Modal, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { DAYS } from '../data/workoutData';
import { getAllNotes, resetAllData } from '../database/db';

export default function SettingsScreen({ navigation }) {
  const { waterTarget, updateWaterTarget, goal, startDate, currentWeek, totalWeeks, reloadDayData, customPlan } = useApp();
  const [tempWaterTarget, setTempWaterTarget] = useState(String(waterTarget));
  const [notes, setNotes] = useState([]);
  const [notesVisible, setNotesVisible] = useState(false);

  useEffect(() => {
    setTempWaterTarget(String(waterTarget));
  }, [waterTarget]);

  async function loadNotes() {
    const all = await getAllNotes();
    setNotes(all);
    setNotesVisible(true);
  }

  async function handleSaveWaterTarget() {
    const val = parseInt(tempWaterTarget);
    if (isNaN(val) || val < 4 || val > 24) {
      Alert.alert('Invalid', 'Water target must be between 4 and 24 glasses.');
      return;
    }
    await updateWaterTarget(val);
    Alert.alert('Saved', `Water target set to ${val} glasses.`);
  }

  function handleReset() {
    Alert.alert(
      'Reset All Data',
      'This will permanently delete all your workout progress, notes, and settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            Alert.alert('Done', 'All data has been cleared. Please restart the app.');
          },
        },
      ]
    );
  }

  const programPct = Math.round(((currentWeek - 1) / totalWeeks) * 100);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={THEME.neon} />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>Settings</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Program Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Program Info</Text>
          <InfoRow label="Start Date" value={startDate ? new Date(startDate).toLocaleDateString('en-IN') : 'Not set'} />
          <InfoRow label="Current Week" value={`Week ${currentWeek} of ${totalWeeks}`} />
          <InfoRow label="Progress" value={`${programPct}%`} />
          {goal ? <InfoRow label="Goal" value={goal} /> : null}
        </View>

        {/* Water Target */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Water Target</Text>
          <View style={styles.waterRow}>
            <TextInput
              style={styles.waterInput}
              value={tempWaterTarget}
              onChangeText={setTempWaterTarget}
              keyboardType="numeric"
              maxLength={2}
            />
            <Text style={styles.waterUnit}>glasses/day</Text>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveWaterTarget}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>Recommended: 12-16 glasses (3-4L). Training days need more.</Text>
        </View>

        {/* Training Plan */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Training Plan</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('PlanEditor')}>
            <Ionicons name="create-outline" size={18} color={THEME.cyan} />
            <Text style={styles.actionBtnText}>Edit Plan (Exercises, Diet, Phases, Goals)</Text>
            <Ionicons name="chevron-forward" size={16} color={THEME.textSecondary} />
          </TouchableOpacity>
          {customPlan && (
            <Text style={[styles.hint, { color: THEME.cyan, marginTop: 6 }]}>Custom plan is active</Text>
          )}
        </View>

        {/* Notes History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Notes</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={loadNotes}>
            <Ionicons name="document-text-outline" size={18} color={THEME.orange} />
            <Text style={styles.actionBtnText}>View All Notes History</Text>
            <Ionicons name="chevron-forward" size={16} color={THEME.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <InfoRow label="App" value="Workout Tracker" />
          <InfoRow label="Program" value="16-Week Boxing + Strength" />
          <InfoRow label="Storage" value="Local SQLite (no account needed)" />
          <InfoRow label="Version" value="1.0.0" />
        </View>

        {/* Danger Zone */}
        <View style={[styles.section, styles.dangerSection]}>
          <Text style={[styles.sectionTitle, { color: THEME.accent }]}>Danger Zone</Text>
          <TouchableOpacity style={styles.dangerBtn} onPress={handleReset}>
            <Ionicons name="trash-outline" size={18} color={THEME.accent} />
            <Text style={styles.dangerBtnText}>Reset All Progress</Text>
          </TouchableOpacity>
          <Text style={styles.hint}>This deletes all workout data and cannot be undone.</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Notes Modal */}
      <Modal visible={notesVisible} transparent animationType="slide" onRequestClose={() => setNotesVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notes History</Text>
              <TouchableOpacity onPress={() => setNotesVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>
            {notes.length === 0 ? (
              <Text style={styles.emptyText}>No notes yet. Write your first note during a workout!</Text>
            ) : (
              <FlatList
                data={notes}
                keyExtractor={(item, i) => String(i)}
                renderItem={({ item }) => (
                  <View style={styles.noteCard}>
                    <View style={styles.noteHeader}>
                      <Text style={styles.noteWeekDay}>Week {item.week} • {DAYS[item.day]}</Text>
                      <Text style={styles.noteDate}>{new Date(item.timestamp).toLocaleDateString('en-IN')}</Text>
                    </View>
                    <Text style={styles.noteText}>{item.note}</Text>
                  </View>
                )}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={infoStyles.row}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: THEME.border,
  },
  label: { color: THEME.textSecondary, fontSize: FONTS.sm },
  value: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, borderBottomWidth: 1, borderBottomColor: THEME.border, backgroundColor: THEME.panel },
  backBtn: { padding: 4, marginRight: 8 },
  screenTitle: { flex: 1, color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold', textAlign: 'center' },
  content: { padding: SPACING.md },
  section: { backgroundColor: THEME.card, borderRadius: 12, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: THEME.border },
  sectionTitle: { color: THEME.text, fontSize: FONTS.md, fontWeight: 'bold', marginBottom: SPACING.sm },
  waterRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  waterInput: {
    width: 60, backgroundColor: THEME.panel, color: THEME.text,
    borderRadius: 8, padding: 10, fontSize: FONTS.lg, fontWeight: 'bold',
    textAlign: 'center', borderWidth: 1, borderColor: THEME.border,
  },
  waterUnit: { color: THEME.textSecondary, fontSize: FONTS.sm, flex: 1 },
  saveBtn: { backgroundColor: THEME.neon, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  saveBtnText: { color: THEME.background, fontWeight: 'bold' },
  hint: { color: THEME.textMuted, fontSize: FONTS.xs, lineHeight: 18 },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: THEME.panel, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: THEME.border,
  },
  actionBtnText: { flex: 1, color: THEME.text, fontSize: FONTS.sm },
  dangerSection: { borderColor: THEME.accent + '44' },
  dangerBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: THEME.accent + '18', padding: 14, borderRadius: 10,
    borderWidth: 1, borderColor: THEME.accent + '44', marginBottom: SPACING.sm,
  },
  dangerBtnText: { color: THEME.accent, fontWeight: '600', fontSize: FONTS.sm },
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.md, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  modalTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  emptyText: { color: THEME.textSecondary, textAlign: 'center', fontSize: FONTS.sm, paddingVertical: SPACING.lg },
  noteCard: { backgroundColor: THEME.card, borderRadius: 10, padding: 12, marginBottom: SPACING.sm, borderWidth: 1, borderColor: THEME.border },
  noteHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  noteWeekDay: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: '600' },
  noteDate: { color: THEME.textMuted, fontSize: FONTS.xs },
  noteText: { color: THEME.text, fontSize: FONTS.sm, lineHeight: 20 },
});
