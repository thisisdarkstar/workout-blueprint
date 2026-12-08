import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import {
  GOALS,
  ACTIVITY_LEVELS,
  EQUIPMENT_OPTIONS,
  DAYS_PER_WEEK_OPTIONS,
  SPLIT_OPTIONS,
  DIET_PREFERENCES,
  calculateTargets,
  calculateBMI,
  buildWeeklySchedule,
} from '../../utils/planGenerator';

export default function RegeneratePlanModal({
  visible,
  onClose,
  userProfile,
  onSave,
}) {
  const [editGoal, setEditGoal] = useState(userProfile?.goal || 'loss');
  const [editTargetChange, setEditTargetChange] = useState(String(userProfile?.targetChangeKg || '5'));
  const [editGender, setEditGender] = useState(userProfile?.gender || 'male');
  const [editAge, setEditAge] = useState(String(userProfile?.age || '25'));
  const [editHeight, setEditHeight] = useState(String(userProfile?.height || '175'));
  const [editWeight, setEditWeight] = useState(String(userProfile?.weight || '62'));
  const [editActivityLevel, setEditActivityLevel] = useState(userProfile?.activityLevel || 'moderate');
  const [editEquipment, setEditEquipment] = useState(userProfile?.equipment || 'full_gym');
  const [editDaysPerWeek, setEditDaysPerWeek] = useState(userProfile?.daysPerWeek || 6);
  const [editSplit, setEditSplit] = useState(userProfile?.split || userProfile?.splitType || 'ppl');
  const [editExperience, setEditExperience] = useState(userProfile?.experience || 'intermediate');
  const [editDietPreference, setEditDietPreference] = useState(userProfile?.dietPreference || 'high_protein');

  useEffect(() => {
    if (userProfile) {
      setEditGoal(userProfile.goal || 'loss');
      setEditTargetChange(String(userProfile.targetChangeKg || '5'));
      setEditGender(userProfile.gender || 'male');
      setEditAge(String(userProfile.age || '25'));
      setEditHeight(String(userProfile.height || '175'));
      setEditWeight(String(userProfile.weight || '62'));
      setEditActivityLevel(userProfile.activityLevel || 'moderate');
      setEditEquipment(userProfile.equipment || 'full_gym');
      setEditDaysPerWeek(userProfile.daysPerWeek || 6);
      setEditSplit(userProfile.split || userProfile.splitType || 'ppl');
      setEditExperience(userProfile.experience || 'intermediate');
      setEditDietPreference(userProfile.dietPreference || 'high_protein');
    }
  }, [userProfile, visible]);

  function triggerHaptic(style = Haptics.ImpactFeedbackStyle.Light) {
    Haptics.impactAsync(style);
  }

  const activeEditGoalConfig = useMemo(() => {
    return GOALS.find(g => g.id === editGoal) || GOALS[0];
  }, [editGoal]);

  const previewProfile = useMemo(() => ({
    goal: editGoal,
    goalTitle: activeEditGoalConfig.title,
    targetChangeKg: parseFloat(editTargetChange) || activeEditGoalConfig.defaultTargetKg,
    gender: editGender,
    age: parseInt(editAge, 10) || 25,
    height: parseFloat(editHeight) || 175,
    weight: parseFloat(editWeight) || 62,
    activityLevel: editActivityLevel,
    equipment: editEquipment,
    daysPerWeek: editDaysPerWeek,
    split: editSplit,
    splitType: editSplit,
    experience: editExperience,
    dietPreference: editDietPreference,
  }), [
    editGoal,
    activeEditGoalConfig,
    editTargetChange,
    editGender,
    editAge,
    editHeight,
    editWeight,
    editActivityLevel,
    editEquipment,
    editDaysPerWeek,
    editSplit,
    editExperience,
    editDietPreference,
  ]);

  const previewSchedule = useMemo(() => buildWeeklySchedule(editSplit, editDaysPerWeek), [editSplit, editDaysPerWeek]);

  const previewTargets = useMemo(() => calculateTargets(previewProfile), [previewProfile]);
  const previewBMI = useMemo(() => calculateBMI(previewProfile.weight, previewProfile.height), [previewProfile.weight, previewProfile.height]);

  async function handleSave() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    const summary = {
      calories: previewTargets.trainingCalories,
      protein: previewTargets.proteinGrams,
      carbs: previewTargets.carbGrams,
      fats: previewTargets.fatGrams,
      fiber: previewTargets.fiberGrams,
      water: previewTargets.waterLiters,
      bmi: previewBMI.bmi,
      bmiLabel: previewBMI.label,
      goalTitle: activeEditGoalConfig.title,
      daysPerWeek: editDaysPerWeek,
      split: editSplit,
    };
    if (onSave) {
      await onSave(previewProfile, summary);
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalSheet, { maxHeight: '92%' }]}>
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="sparkles" size={20} color={THEME.neon} />
              <Text style={styles.modalTitle}>Regenerate Program & Profile</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Goal Selector */}
            <Text style={styles.label}>Primary Goal</Text>
            <View style={styles.goalPillsRow}>
              {GOALS.map(g => {
                const isSel = editGoal === g.id;
                const shortLabel =
                  g.id === 'loss' ? 'Fat Loss'
                    : g.id === 'muscle' ? 'Muscle'
                    : g.id === 'gain' ? 'Mass Gain'
                    : 'Stamina';
                return (
                  <TouchableOpacity
                    key={g.id}
                    style={[
                      styles.goalPill,
                      isSel && { borderColor: g.color, backgroundColor: g.color + '20' },
                    ]}
                    onPress={() => {
                      triggerHaptic();
                      setEditGoal(g.id);
                      setEditTargetChange(String(g.defaultTargetKg));
                    }}
                  >
                    <Ionicons name={g.icon} size={14} color={isSel ? g.color : THEME.textSecondary} />
                    <Text style={[styles.goalPillText, isSel && { color: g.color, fontWeight: 'bold' }]} numberOfLines={1}>
                      {shortLabel}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Equipment Option */}
            <Text style={styles.label}>Available Equipment</Text>
            <View style={styles.optionsWrap}>
              {EQUIPMENT_OPTIONS.map(eq => {
                const isSel = editEquipment === eq.id;
                return (
                  <TouchableOpacity
                    key={eq.id}
                    style={[styles.smallOptionPill, isSel && { borderColor: activeEditGoalConfig.color, backgroundColor: activeEditGoalConfig.color + '18' }]}
                    onPress={() => { triggerHaptic(); setEditEquipment(eq.id); }}
                  >
                    <Ionicons name={eq.icon} size={16} color={isSel ? activeEditGoalConfig.color : THEME.textSecondary} />
                    <Text style={[styles.smallOptionText, isSel && { color: activeEditGoalConfig.color, fontWeight: 'bold' }]}>
                      {eq.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Frequency (Days/Wk) */}
            <Text style={styles.label}>Training Frequency</Text>
            <View style={styles.optionsWrap}>
              {DAYS_PER_WEEK_OPTIONS.map(d => {
                const isSel = editDaysPerWeek === d.days;
                return (
                  <TouchableOpacity
                    key={d.days}
                    style={[styles.smallOptionPill, isSel && { borderColor: activeEditGoalConfig.color, backgroundColor: activeEditGoalConfig.color + '18' }]}
                    onPress={() => { triggerHaptic(); setEditDaysPerWeek(d.days); }}
                  >
                    <Text style={[styles.smallOptionText, isSel && { color: activeEditGoalConfig.color, fontWeight: 'bold' }]}>
                      {d.days} Days / Wk
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Split */}
            <Text style={styles.label}>Workout Split</Text>
            <View style={styles.optionsWrap}>
              {SPLIT_OPTIONS.map(sp => {
                const isSel = editSplit === sp.id;
                return (
                  <TouchableOpacity
                    key={sp.id}
                    style={[styles.smallOptionPill, isSel && { borderColor: activeEditGoalConfig.color, backgroundColor: activeEditGoalConfig.color + '18' }]}
                    onPress={() => { triggerHaptic(); setEditSplit(sp.id); }}
                  >
                    <Text style={[styles.smallOptionText, isSel && { color: activeEditGoalConfig.color, fontWeight: 'bold' }]}>
                      {sp.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Live Weekly Schedule Preview */}
            <View style={styles.schedulePreviewCard}>
              <Text style={styles.schedulePreviewHead}>Weekly Schedule Preview</Text>
              {previewSchedule.map((slot, idx) => (
                <View key={idx} style={styles.schedulePreviewRow}>
                  <Text style={styles.schedulePreviewDay}>{slot.day.slice(0, 3)}</Text>
                  <Text
                    style={[styles.schedulePreviewTitle, slot.isRest && { color: THEME.textMuted }]}
                    numberOfLines={1}
                  >
                    {slot.label}
                  </Text>
                </View>
              ))}
            </View>

            {/* Diet Preference */}
            <Text style={styles.label}>Nutrition Lifestyle</Text>
            <View style={styles.optionsWrap}>
              {DIET_PREFERENCES.map(dp => {
                const isSel = editDietPreference === dp.id;
                return (
                  <TouchableOpacity
                    key={dp.id}
                    style={[styles.smallOptionPill, isSel && { borderColor: activeEditGoalConfig.color, backgroundColor: activeEditGoalConfig.color + '18' }]}
                    onPress={() => { triggerHaptic(); setEditDietPreference(dp.id); }}
                  >
                    <Text style={[styles.smallOptionText, isSel && { color: activeEditGoalConfig.color, fontWeight: 'bold' }]}>
                      {dp.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Target Change */}
            <Text style={styles.label}>{activeEditGoalConfig.targetLabel} (kg)</Text>
            <View style={styles.targetRow}>
              <TextInput
                style={[styles.input, { width: 80, textAlign: 'center', fontWeight: 'bold' }]}
                value={editTargetChange}
                onChangeText={setEditTargetChange}
                keyboardType="numeric"
                maxLength={4}
              />
              <Text style={styles.unitText}>kg</Text>
            </View>

            {/* Gender */}
            <Text style={styles.label}>Biological Sex</Text>
            <View style={styles.genderRow}>
              {['male', 'female'].map(g => (
                <TouchableOpacity
                  key={g}
                  style={[
                    styles.genderBtn,
                    editGender === g && { backgroundColor: activeEditGoalConfig.color, borderColor: activeEditGoalConfig.color },
                  ]}
                  onPress={() => {
                    triggerHaptic();
                    setEditGender(g);
                  }}
                >
                  <Text style={[
                    styles.genderBtnText,
                    editGender === g && { color: THEME.background, fontWeight: 'bold' },
                  ]}>
                    {g === 'male' ? 'Male ♂' : 'Female ♀'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Biometrics Grid */}
            <View style={styles.bioGrid}>
              <View style={styles.bioCol}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  style={styles.input}
                  value={editAge}
                  onChangeText={setEditAge}
                  keyboardType="numeric"
                  maxLength={3}
                />
              </View>
              <View style={styles.bioCol}>
                <Text style={styles.label}>Height (cm)</Text>
                <TextInput
                  style={styles.input}
                  value={editHeight}
                  onChangeText={setEditHeight}
                  keyboardType="numeric"
                  maxLength={3}
                />
              </View>
              <View style={styles.bioCol}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={editWeight}
                  onChangeText={setEditWeight}
                  keyboardType="numeric"
                  maxLength={4}
                />
              </View>
            </View>

            {/* Activity Level */}
            <Text style={styles.label}>Activity Level</Text>
            <View style={{ gap: 6, marginBottom: SPACING.md }}>
              {ACTIVITY_LEVELS.map(lvl => (
                <TouchableOpacity
                  key={lvl.id}
                  style={[
                    styles.activityRow,
                    editActivityLevel === lvl.id && { borderColor: activeEditGoalConfig.color, backgroundColor: activeEditGoalConfig.color + '15' },
                  ]}
                  onPress={() => {
                    triggerHaptic();
                    setEditActivityLevel(lvl.id);
                  }}
                >
                  <View>
                    <Text style={[styles.activityLabel, editActivityLevel === lvl.id && { color: activeEditGoalConfig.color, fontWeight: 'bold' }]}>
                      {lvl.label}
                    </Text>
                    <Text style={styles.activityDesc}>{lvl.desc}</Text>
                  </View>
                  {editActivityLevel === lvl.id && (
                    <Ionicons name="checkmark-circle" size={18} color={activeEditGoalConfig.color} />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            {/* Recalculated Targets Preview */}
            <View style={[styles.previewBox, { borderColor: activeEditGoalConfig.color + '66' }]}>
              <Text style={[styles.previewHeading, { color: activeEditGoalConfig.color }]}>
                Projected Daily Targets
              </Text>
              <View style={styles.previewNumbers}>
                <View style={styles.previewNumItem}>
                  <Text style={[styles.previewNumVal, { color: activeEditGoalConfig.color }]}>
                    {previewTargets.trainingCalories}
                  </Text>
                  <Text style={styles.previewNumLbl}>kcal / day</Text>
                </View>
                <View style={styles.previewNumItem}>
                  <Text style={[styles.previewNumVal, { color: THEME.orange }]}>
                    {previewTargets.proteinGrams}g
                  </Text>
                  <Text style={styles.previewNumLbl}>Protein</Text>
                </View>
                <View style={styles.previewNumItem}>
                  <Text style={[styles.previewNumVal, { color: THEME.cyan }]}>
                    {previewTargets.carbGrams}g
                  </Text>
                  <Text style={styles.previewNumLbl}>Carbs</Text>
                </View>
                <View style={styles.previewNumItem}>
                  <Text style={[styles.previewNumVal, { color: THEME.neon }]}>
                    {previewTargets.fatGrams}g
                  </Text>
                  <Text style={styles.previewNumLbl}>Fats</Text>
                </View>
              </View>
              <Text style={styles.previewSub}>
                BMI: {previewBMI.bmi} ({previewBMI.label}) · Hydration: {previewTargets.waterLiters}L
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.saveProfileBtn, { backgroundColor: activeEditGoalConfig.color }]}
              onPress={handleSave}
            >
              <Ionicons name="checkmark" size={20} color={THEME.background} />
              <Text style={styles.saveProfileBtnText}>Regenerate & Apply Plan</Text>
            </TouchableOpacity>
            <View style={{ height: 48 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: THEME.panel,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.md,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  label: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontWeight: 'bold',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  goalPillsRow: { flexDirection: 'row', gap: 6, marginBottom: SPACING.md },
  goalPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: THEME.card,
    paddingVertical: 10,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  goalPillText: { color: THEME.textSecondary, fontSize: FONTS.xs },
  optionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SPACING.md,
  },
  smallOptionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADII.sm,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  smallOptionText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
  },
  targetRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: SPACING.md },
  unitText: { color: THEME.textSecondary, fontSize: FONTS.md, fontWeight: '600' },
  genderRow: { flexDirection: 'row', gap: 8, marginBottom: SPACING.md },
  genderBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADII.sm,
    backgroundColor: THEME.card,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  genderBtnText: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600' },
  bioGrid: { flexDirection: 'row', gap: 8, marginBottom: SPACING.md },
  bioCol: { flex: 1 },
  input: {
    backgroundColor: THEME.card,
    color: THEME.text,
    borderRadius: RADII.sm,
    padding: 10,
    fontSize: FONTS.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: THEME.card,
    padding: 10,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  activityLabel: { color: THEME.text, fontSize: FONTS.sm },
  activityDesc: { color: THEME.textMuted, fontSize: FONTS.xs },
  previewBox: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderWidth: 1.5,
    marginBottom: SPACING.md,
  },
  previewHeading: { fontSize: FONTS.xs, fontWeight: 'bold', textTransform: 'uppercase', marginBottom: SPACING.xs },
  previewNumbers: { flexDirection: 'row', justifyContent: 'space-around', marginVertical: SPACING.xs },
  previewNumItem: { alignItems: 'center' },
  previewNumVal: { fontSize: FONTS.xl, fontWeight: 'bold' },
  previewNumLbl: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  previewSub: { color: THEME.textMuted, fontSize: FONTS.xs, textAlign: 'center', marginTop: SPACING.xs },
  schedulePreviewCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    marginBottom: SPACING.md,
  },
  schedulePreviewHead: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  schedulePreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    gap: 8,
  },
  schedulePreviewDay: {
    color: THEME.primary,
    fontSize: 11,
    fontWeight: '700',
    width: 30,
  },
  schedulePreviewTitle: {
    color: THEME.text,
    fontSize: 11.5,
    fontWeight: '500',
    flex: 1,
  },
  saveProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: RADII.md,
    ...SHADOWS.md,
  },
  saveProfileBtnText: { color: THEME.background, fontSize: FONTS.md, fontWeight: 'bold' },
});
