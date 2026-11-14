import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  TextInput, FlatList,
} from 'react-native';
import ConfirmModal from './ConfirmModal';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { calculateBMI } from '../utils/planGenerator';

export default function WeightTracker({ compact = false }) {
  const {
    userProfile, weightLogs, latestWeight,
    logWeight, deleteWeightLog,
  } = useApp();

  const [modalVisible, setModalVisible] = useState(false);
  const [historyVisible, setHistoryVisible] = useState(false);
  const [inputWeight, setInputWeight] = useState(
    latestWeight ? String(latestWeight) : (userProfile?.weight ? String(userProfile.weight) : '70')
  );
  const [note, setNote] = useState('');
  const [deleteLogId, setDeleteLogId] = useState(null);
  const [invalidWeightModal, setInvalidWeightModal] = useState(false);

  // Initial starting weight
  const startingWeight = useMemo(() => {
    if (weightLogs && weightLogs.length > 0) {
      // Oldest log
      return weightLogs[weightLogs.length - 1].weight;
    }
    return userProfile?.weight ? parseFloat(userProfile.weight) : 70;
  }, [weightLogs, userProfile]);

  const currentWeight = latestWeight ?? startingWeight;
  const goalType = userProfile?.goal || 'muscle';
  const targetChangeKg = userProfile?.targetChangeKg || 3;

  const targetWeight = useMemo(() => {
    if (goalType === 'loss') return Math.max(30, startingWeight - targetChangeKg);
    if (goalType === 'gain') return startingWeight + targetChangeKg;
    return startingWeight; // muscle recomp
  }, [goalType, startingWeight, targetChangeKg]);

  // Progress Calculation
  const progressStats = useMemo(() => {
    const diff = currentWeight - startingWeight;
    if (goalType === 'loss') {
      const lost = Math.max(0, -diff);
      const pct = Math.min(100, Math.round((lost / Math.max(0.1, targetChangeKg)) * 100));
      const remaining = Math.max(0, targetChangeKg - lost);
      return {
        pct,
        remaining: remaining.toFixed(1),
        achieved: lost.toFixed(1),
        label: `${lost.toFixed(1)} kg lost of ${targetChangeKg} kg goal`,
        color: THEME.orange,
      };
    } else if (goalType === 'gain') {
      const gained = Math.max(0, diff);
      const pct = Math.min(100, Math.round((gained / Math.max(0.1, targetChangeKg)) * 100));
      const remaining = Math.max(0, targetChangeKg - gained);
      return {
        pct,
        remaining: remaining.toFixed(1),
        achieved: gained.toFixed(1),
        label: `${gained.toFixed(1)} kg gained of ${targetChangeKg} kg goal`,
        color: THEME.cyan,
      };
    } else {
      // Muscle
      return {
        pct: 100,
        remaining: '0',
        achieved: (currentWeight - startingWeight).toFixed(1),
        label: `Current: ${currentWeight} kg (Targeting athletic definition)`,
        color: THEME.primary,
      };
    }
  }, [goalType, currentWeight, startingWeight, targetChangeKg]);

  const currentBMI = useMemo(() => {
    const height = userProfile?.height || 175;
    return calculateBMI(currentWeight, height);
  }, [currentWeight, userProfile?.height]);

  async function handleSaveWeighIn() {
    const val = parseFloat(inputWeight);
    if (isNaN(val) || val < 30 || val > 300) {
      setInvalidWeightModal(true);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logWeight(val, note.trim());
    setModalVisible(false);
    setNote('');
  }

  function adjustWeight(delta) {
    Haptics.selectionAsync();
    const curr = parseFloat(inputWeight) || currentWeight;
    setInputWeight((curr + delta).toFixed(1));
  }

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Ionicons name="scale-outline" size={18} color={progressStats.color} />
          <Text style={styles.title}>Weight & Body Progress</Text>
        </View>
        <View style={styles.headerBtns}>
          <TouchableOpacity
            style={styles.historyBtn}
            onPress={() => setHistoryVisible(true)}
          >
            <Ionicons name="time-outline" size={14} color={THEME.textSecondary} />
            <Text style={styles.historyBtnText}>History</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.logBtn, { backgroundColor: progressStats.color }]}
            onPress={() => {
              setInputWeight(String(currentWeight));
              setModalVisible(true);
            }}
          >
            <Ionicons name="add" size={14} color={THEME.background} />
            <Text style={styles.logBtnText}>Log Weight</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Metric Row: Starting -> Current -> Target */}
      <View style={styles.statsRow}>
        <View style={styles.statCol}>
          <Text style={styles.statLabel}>Start</Text>
          <Text style={styles.statVal}>{startingWeight} kg</Text>
        </View>
        <Ionicons name="arrow-forward" size={14} color={THEME.textMuted} />
        <View style={styles.statCol}>
          <Text style={[styles.statLabel, { color: progressStats.color }]}>Current</Text>
          <Text style={[styles.statVal, { color: progressStats.color, fontSize: FONTS.lg }]}>
            {currentWeight} kg
          </Text>
        </View>
        {goalType !== 'muscle' && (
          <>
            <Ionicons name="arrow-forward" size={14} color={THEME.textMuted} />
            <View style={styles.statCol}>
              <Text style={styles.statLabel}>Goal</Text>
              <Text style={styles.statVal}>{targetWeight.toFixed(1)} kg</Text>
            </View>
          </>
        )}
      </View>

      {/* Milestone Progress Bar */}
      {goalType !== 'muscle' && (
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressStats.pct}%`, backgroundColor: progressStats.color },
              ]}
            />
          </View>
          <View style={styles.progressInfoRow}>
            <Text style={styles.progressText}>{progressStats.label}</Text>
            <Text style={[styles.progressPct, { color: progressStats.color }]}>
              {progressStats.pct}%
            </Text>
          </View>
        </View>
      )}

      {/* Footer Chips: BMI and Delta */}
      <View style={styles.footerRow}>
        <View style={styles.chip}>
          <Text style={styles.chipText}>
            BMI: <Text style={{ color: currentBMI.color, fontWeight: 'bold' }}>{currentBMI.bmi} ({currentBMI.label})</Text>
          </Text>
        </View>
        <View style={styles.chip}>
          <Text style={styles.chipText}>
            Total Delta: <Text style={{
              color: currentWeight < startingWeight ? THEME.orange : currentWeight > startingWeight ? THEME.cyan : THEME.text,
              fontWeight: 'bold',
            }}>
              {currentWeight > startingWeight ? `+${(currentWeight - startingWeight).toFixed(1)}` : (currentWeight - startingWeight).toFixed(1)} kg
            </Text>
          </Text>
        </View>
      </View>

      {/* Log Weigh-In Modal */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Record Weigh-In ⚖️</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSub}>Track your weight to stay aligned with your {userProfile?.goalTitle || 'fitness'} plan.</Text>

            <View style={styles.weighInBox}>
              <Text style={styles.inputLabel}>TODAY'S WEIGHT</Text>
              <View style={styles.weighInputRow}>
                <TextInput
                  style={styles.weighInput}
                  value={inputWeight}
                  onChangeText={setInputWeight}
                  keyboardType="numeric"
                  maxLength={5}
                />
                <Text style={styles.weighUnit}>kg</Text>
              </View>

              {/* Quick Stepper Buttons */}
              <View style={styles.stepperRow}>
                {[-0.5, -0.1, +0.1, +0.5].map(d => (
                  <TouchableOpacity
                    key={d}
                    style={styles.stepperBtn}
                    onPress={() => adjustWeight(d)}
                  >
                    <Text style={styles.stepperText}>{d > 0 ? `+${d}` : d}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.noteInputWrap}>
              <Text style={styles.inputLabel}>NOTE (OPTIONAL)</Text>
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={setNote}
                placeholder="e.g. Morning fasted, post hydration, etc."
                placeholderTextColor={THEME.textMuted}
                maxLength={60}
              />
            </View>

            <TouchableOpacity
              style={[styles.saveModalBtn, { backgroundColor: progressStats.color }]}
              onPress={handleSaveWeighIn}
            >
              <Ionicons name="checkmark" size={18} color={THEME.background} />
              <Text style={styles.saveModalBtnText}>Save Weigh-In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* History Modal */}
      <Modal visible={historyVisible} transparent animationType="slide" onRequestClose={() => setHistoryVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { maxHeight: '75%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Weight Log History</Text>
              <TouchableOpacity onPress={() => setHistoryVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            {weightLogs.length === 0 ? (
              <Text style={styles.emptyText}>No weigh-in logs recorded yet.</Text>
            ) : (
              <FlatList
                data={weightLogs}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
                renderItem={({ item, index }) => {
                  const prev = weightLogs[index + 1];
                  const diff = prev ? (item.weight - prev.weight).toFixed(1) : null;
                  return (
                    <View style={styles.historyItem}>
                      <View>
                        <Text style={styles.historyWeight}>{item.weight} kg</Text>
                        <Text style={styles.historyDate}>
                          {new Date(item.timestamp).toLocaleDateString('en-IN', {
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                          })}
                        </Text>
                        {item.note ? <Text style={styles.historyNote}>{item.note}</Text> : null}
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        {diff !== null && (
                          <Text style={[styles.historyDiff, { color: parseFloat(diff) < 0 ? THEME.neon : THEME.orange }]}>
                            {parseFloat(diff) > 0 ? `+${diff}` : diff} kg
                          </Text>
                        )}
                        <TouchableOpacity
                          onPress={() => setDeleteLogId(item.id)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Ionicons name="trash-outline" size={16} color={THEME.accent + '88'} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>

      {/* Themed Delete Weight Entry Confirmation Dialog */}
      <ConfirmModal
        visible={deleteLogId !== null}
        onClose={() => setDeleteLogId(null)}
        onConfirm={async () => {
          if (deleteLogId) {
            await deleteWeightLog(deleteLogId);
            setDeleteLogId(null);
          }
        }}
        title="Delete Weight Entry?"
        subtitle="This weigh-in log will be permanently removed from your weight history."
        icon="trash-outline"
        iconColor={THEME.accent}
        confirmText="Delete Entry"
        confirmIcon="trash"
        confirmColor={THEME.accent}
        cancelText="Cancel"
        isDestructive
      />

      {/* Themed Invalid Weight Dialog */}
      <ConfirmModal
        visible={invalidWeightModal}
        onClose={() => setInvalidWeightModal(false)}
        onConfirm={() => setInvalidWeightModal(false)}
        title="Invalid Weight"
        subtitle="Please enter a realistic body weight between 30 kg and 300 kg."
        icon="alert-circle-outline"
        iconColor={THEME.orange}
        isDestructive={false}
        singleButton
        confirmText="Understood"
        confirmIcon="checkmark"
        confirmColor={THEME.orange}
        type="warning"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.card,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  titleWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { color: THEME.text, fontSize: FONTS.sm, fontWeight: 'bold' },
  headerBtns: { flexDirection: 'row', gap: 6 },
  historyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
    backgroundColor: THEME.panel, borderWidth: 1, borderColor: THEME.border,
  },
  historyBtnText: { color: THEME.textSecondary, fontSize: FONTS.xs },
  logBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6,
  },
  logBtnText: { color: THEME.background, fontSize: FONTS.xs, fontWeight: 'bold' },

  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    paddingVertical: 8, backgroundColor: THEME.panel, borderRadius: 8, marginVertical: 6,
  },
  statCol: { alignItems: 'center' },
  statLabel: { color: THEME.textMuted, fontSize: 10, textTransform: 'uppercase' },
  statVal: { color: THEME.text, fontSize: FONTS.md, fontWeight: 'bold', marginTop: 2 },

  progressContainer: { marginTop: 8 },
  progressTrack: { height: 6, backgroundColor: THEME.border, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  progressInfoRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  progressText: { color: THEME.textSecondary, fontSize: FONTS.xs },
  progressPct: { fontSize: FONTS.xs, fontWeight: 'bold' },

  footerRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  chip: { backgroundColor: THEME.panel, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  chipText: { color: THEME.textSecondary, fontSize: FONTS.xs },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.md, paddingBottom: 32 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  modalTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  modalSub: { color: THEME.textSecondary, fontSize: FONTS.xs, marginBottom: SPACING.md },
  weighInBox: { backgroundColor: THEME.card, padding: 14, borderRadius: 10, alignItems: 'center', marginBottom: 12 },
  inputLabel: { color: THEME.textSecondary, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  weighInputRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  weighInput: { color: THEME.text, fontSize: 36, fontWeight: 'bold', minWidth: 100, textAlign: 'center' },
  weighUnit: { color: THEME.textSecondary, fontSize: FONTS.lg, fontWeight: '600' },
  stepperRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  stepperBtn: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6,
    backgroundColor: THEME.panel, borderWidth: 1, borderColor: THEME.border,
  },
  stepperText: { color: THEME.text, fontSize: FONTS.xs, fontWeight: '600' },
  noteInputWrap: { marginBottom: 16 },
  noteInput: {
    backgroundColor: THEME.card, color: THEME.text, borderRadius: 8,
    padding: 10, fontSize: FONTS.sm, borderWidth: 1, borderColor: THEME.border,
  },
  saveModalBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: 10,
  },
  saveModalBtnText: { color: THEME.background, fontSize: FONTS.md, fontWeight: 'bold' },

  historyItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: THEME.border,
  },
  historyWeight: { color: THEME.text, fontSize: FONTS.md, fontWeight: 'bold' },
  historyDate: { color: THEME.textMuted, fontSize: FONTS.xs, marginTop: 2 },
  historyNote: { color: THEME.textSecondary, fontSize: FONTS.xs, fontStyle: 'italic', marginTop: 2 },
  historyDiff: { fontSize: FONTS.xs, fontWeight: 'bold' },
  emptyText: { color: THEME.textSecondary, textAlign: 'center', paddingVertical: 24, fontSize: FONTS.sm },
});
