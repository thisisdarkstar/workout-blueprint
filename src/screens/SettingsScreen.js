import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, FlatList, Share, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { DAYS } from '../data/workoutData';
import { getAllNotes } from '../database/db';
import ConfirmModal from '../components/ConfirmModal';
import {
  GOALS,
  ACTIVITY_LEVELS,
  EXPERIENCE_LEVELS,
  EQUIPMENT_OPTIONS,
  DAYS_PER_WEEK_OPTIONS,
  SPLIT_OPTIONS,
  DIET_PREFERENCES,
  calculateTargets,
  calculateBMI,
} from '../utils/planGenerator';

export default function SettingsScreen({ navigation }) {
  const {
    waterTarget, updateWaterTarget, goal, startDate,
    currentWeek, totalWeeks, customPlan, userProfile,
    updateUserProfile, resetAllProgress, exportBackup, restoreBackup,
  } = useApp();

  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [tempWaterTarget, setTempWaterTarget] = useState(String(waterTarget));
  const [notes, setNotes] = useState([]);
  const [notesVisible, setNotesVisible] = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);

  // Recalculated Plan Success Modal
  const [recalcModalVisible, setRecalcModalVisible] = useState(false);
  const [savedTargetsSummary, setSavedTargetsSummary] = useState(null);

  // Backup & Restore Modals
  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [backupJsonText, setBackupJsonText] = useState('');
  const [importModalVisible, setImportModalVisible] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState('');

  // Themed Info / Feedback Modal
  const [infoModal, setInfoModal] = useState({
    visible: false,
    title: '',
    subtitle: '',
    icon: 'information-circle',
    color: THEME.neon,
    type: 'info',
  });

  // Profile Edit Modal State
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [editGoal, setEditGoal] = useState(userProfile?.goal || 'muscle');
  const [editTargetChange, setEditTargetChange] = useState(String(userProfile?.targetChangeKg || '3'));
  const [editGender, setEditGender] = useState(userProfile?.gender || 'male');
  const [editAge, setEditAge] = useState(String(userProfile?.age || '25'));
  const [editHeight, setEditHeight] = useState(String(userProfile?.height || '175'));
  const [editWeight, setEditWeight] = useState(String(userProfile?.weight || '72'));
  const [editActivityLevel, setEditActivityLevel] = useState(userProfile?.activityLevel || 'moderate');
  const [editEquipment, setEditEquipment] = useState(userProfile?.equipment || 'full_gym');
  const [editDaysPerWeek, setEditDaysPerWeek] = useState(userProfile?.daysPerWeek || 4);
  const [editSplit, setEditSplit] = useState(userProfile?.split || 'upper_lower');
  const [editExperience, setEditExperience] = useState(userProfile?.experience || 'intermediate');
  const [editDietPreference, setEditDietPreference] = useState(userProfile?.dietPreference || 'high_protein');

  useEffect(() => {
    setTempWaterTarget(String(waterTarget));
  }, [waterTarget]);

  useEffect(() => {
    if (userProfile) {
      setEditGoal(userProfile.goal || 'muscle');
      setEditTargetChange(String(userProfile.targetChangeKg || '3'));
      setEditGender(userProfile.gender || 'male');
      setEditAge(String(userProfile.age || '25'));
      setEditHeight(String(userProfile.height || '175'));
      setEditWeight(String(userProfile.weight || '72'));
      setEditActivityLevel(userProfile.activityLevel || 'moderate');
      setEditEquipment(userProfile.equipment || 'full_gym');
      setEditDaysPerWeek(userProfile.daysPerWeek || 4);
      setEditSplit(userProfile.split || 'upper_lower');
      setEditExperience(userProfile.experience || 'intermediate');
      setEditDietPreference(userProfile.dietPreference || 'high_protein');
    }
  }, [userProfile]);

  function triggerHaptic(style = Haptics.ImpactFeedbackStyle.Light) {
    Haptics.impactAsync(style);
  }

  async function loadNotes() {
    const all = await getAllNotes();
    setNotes(all);
    setNotesVisible(true);
  }

  async function handleSaveWaterTarget() {
    const val = parseInt(tempWaterTarget, 10);
    if (isNaN(val) || val < 4 || val > 24) {
      setInfoModal({
        visible: true,
        title: 'Invalid Target',
        subtitle: 'Daily water target must be between 4 and 24 glasses.',
        icon: 'alert-circle-outline',
        color: THEME.orange,
        type: 'warning',
      });
      return;
    }
    await updateWaterTarget(val);
    setInfoModal({
      visible: true,
      title: 'Water Target Saved! 💧',
      subtitle: `Daily hydration goal set to ${val} glasses (~${(val * 0.25).toFixed(1)}L).`,
      icon: 'water',
      color: THEME.cyan,
      type: 'success',
    });
  }

  // Live calculations for Edit Profile Modal
  const activeEditGoalConfig = useMemo(() => {
    return GOALS.find(g => g.id === editGoal) || GOALS[1];
  }, [editGoal]);

  const previewProfile = useMemo(() => ({
    goal: editGoal,
    goalTitle: activeEditGoalConfig.title,
    targetChangeKg: parseFloat(editTargetChange) || activeEditGoalConfig.defaultTargetKg,
    gender: editGender,
    age: parseInt(editAge, 10) || 25,
    height: parseFloat(editHeight) || 175,
    weight: parseFloat(editWeight) || 70,
    activityLevel: editActivityLevel,
    equipment: editEquipment,
    daysPerWeek: editDaysPerWeek,
    split: editSplit,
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

  const previewTargets = useMemo(() => calculateTargets(previewProfile), [previewProfile]);
  const previewBMI = useMemo(() => calculateBMI(previewProfile.weight, previewProfile.height), [previewProfile.weight, previewProfile.height]);

  async function handleSaveProfile() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    await updateUserProfile(previewProfile);
    setSavedTargetsSummary({
      calories: previewTargets.trainingCalories,
      protein: previewTargets.proteinGrams,
      carbs: previewTargets.carbGrams,
      fats: previewTargets.fatGrams,
      water: previewTargets.waterLiters,
      bmi: previewBMI.bmi,
      bmiLabel: previewBMI.label,
      goalTitle: activeEditGoalConfig.title,
      daysPerWeek: editDaysPerWeek,
      split: editSplit,
    });
    setProfileModalVisible(false);
    setRecalcModalVisible(true);
  }

  async function handleExportBackup() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    const json = await exportBackup();
    setBackupJsonText(json);
    setExportModalVisible(true);
  }

  async function handleShareBackup() {
    try {
      await Share.share({
        message: backupJsonText,
        title: 'WorkoutTracker_Backup.json',
      });
    } catch (e) {
      console.warn('Share error:', e);
    }
  }

  async function handleImportBackup() {
    if (!importJsonText.trim()) {
      setImportError('Please paste valid JSON backup data.');
      return;
    }
    const success = await restoreBackup(importJsonText.trim());
    if (success) {
      setImportModalVisible(false);
      setImportJsonText('');
      setImportError('');
      setInfoModal({
        visible: true,
        title: 'Backup Restored! 🎉',
        subtitle: 'All workouts, logs, weights, and customized plans have been safely restored.',
        icon: 'checkmark-done-circle',
        color: THEME.neon,
        type: 'success',
      });
    } else {
      setImportError('Invalid backup file or corrupt data format.');
    }
  }

  function handleReset() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setResetModalVisible(true);
  }

  async function performReset() {
    await resetAllProgress();
    setResetModalVisible(false);
  }

  const programPct = Math.round(((currentWeek - 1) / totalWeeks) * 100);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={THEME.neon} />
        </TouchableOpacity>
        <Text style={styles.screenTitle}>Settings & Program</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, isTablet && styles.contentTablet]}
        showsVerticalScrollIndicator={false}
      >
        {/* Fitness Profile & Targets Card */}
        <View style={[styles.section, { borderColor: THEME.neon + '44' }]}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleWrap}>
              <Ionicons name="fitness-outline" size={18} color={THEME.neon} />
              <Text style={styles.sectionTitle}>Fitness Profile & Program</Text>
            </View>
            <TouchableOpacity
              style={styles.editProfileBtn}
              onPress={() => {
                triggerHaptic();
                setProfileModalVisible(true);
              }}
            >
              <Ionicons name="sparkles" size={14} color={THEME.background} />
              <Text style={styles.editProfileBtnText}>Regenerate Plan</Text>
            </TouchableOpacity>
          </View>

          <InfoRow
            label="Goal"
            value={userProfile?.goalTitle || goal || 'Build Lean Muscle'}
          />
          <InfoRow
            label="Equipment"
            value={EQUIPMENT_OPTIONS.find(e => e.id === userProfile?.equipment)?.label || 'Full Gym Access'}
          />
          <InfoRow
            label="Frequency & Split"
            value={`${userProfile?.daysPerWeek || 4} Days/wk · ${SPLIT_OPTIONS.find(s => s.id === userProfile?.split)?.label || 'Upper / Lower'}`}
          />
          <InfoRow
            label="Experience"
            value={EXPERIENCE_LEVELS.find(e => e.id === userProfile?.experience)?.label || 'Intermediate'}
          />
          <InfoRow
            label="Diet Style"
            value={DIET_PREFERENCES.find(d => d.id === userProfile?.dietPreference)?.label || 'High Protein'}
          />
          <InfoRow
            label="Biometrics"
            value={`${userProfile?.gender === 'female' ? 'Female ♀' : 'Male ♂'} · ${userProfile?.age || 25} yrs · ${userProfile?.height || 175} cm · ${userProfile?.weight || 72} kg`}
          />
          {customPlan?.targets ? (
            <>
              <InfoRow
                label="Daily Training Target"
                value={`${customPlan.targets.trainingCalories} kcal (Rest: ${customPlan.targets.restCalories} kcal)`}
              />
              <InfoRow
                label="Target Macros"
                value={`P: ${customPlan.targets.proteinGrams}g · C: ${customPlan.targets.carbGrams}g · F: ${customPlan.targets.fatGrams}g`}
              />
              <InfoRow
                label="Recommended Water"
                value={`${customPlan.targets.waterLiters} L (${customPlan.targets.waterGlasses} glasses)`}
              />
            </>
          ) : null}
        </View>

        {/* Program Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Timeline & Progress</Text>
          <InfoRow label="Start Date" value={startDate ? new Date(startDate).toLocaleDateString('en-IN') : 'Not set'} />
          <InfoRow label="Current Week" value={`Week ${currentWeek} of ${totalWeeks}`} />
          <InfoRow label="Progress Completed" value={`${programPct}%`} />
        </View>

        {/* Water Target */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hydration Target</Text>
          <View style={styles.waterRow}>
            <TextInput
              style={styles.waterInput}
              value={tempWaterTarget}
              onChangeText={setTempWaterTarget}
              keyboardType="numeric"
              maxLength={2}
            />
            <Text style={styles.waterUnit}>glasses/day (~{(parseInt(tempWaterTarget, 10) || 12) * 0.25}L)</Text>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveWaterTarget}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.hint}>Recommended: 12-16 glasses (3-4L). Heavy lifting days require higher hydration.</Text>
        </View>

        {/* Training Plan Manual Editor */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Routine & Diet Customizer</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('PlanEditor')}>
            <Ionicons name="create-outline" size={18} color={THEME.cyan} />
            <Text style={styles.actionBtnText}>Fine-tune Individual Exercises & Meals</Text>
            <Ionicons name="chevron-forward" size={16} color={THEME.textSecondary} />
          </TouchableOpacity>
          {customPlan && (
            <Text style={[styles.hint, { color: THEME.cyan, marginTop: 6 }]}>Custom generated program is active</Text>
          )}
        </View>

        {/* Notes History */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Training Notes</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={loadNotes}>
            <Ionicons name="document-text-outline" size={18} color={THEME.orange} />
            <Text style={styles.actionBtnText}>View All Workout Notes History</Text>
            <Ionicons name="chevron-forward" size={16} color={THEME.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Data Backup & Restore */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data Backup & Portability</Text>
          <Text style={[styles.hint, { marginBottom: SPACING.sm }]}>
            Export your entire database (workouts, weights, notes, custom plan) as a standalone JSON file.
          </Text>
          <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
            <TouchableOpacity style={[styles.actionBtn, { flex: 1 }]} onPress={handleExportBackup}>
              <Ionicons name="cloud-upload-outline" size={18} color={THEME.neon} />
              <Text style={styles.actionBtnText}>Export Backup</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { flex: 1 }]} onPress={() => { setImportError(''); setImportModalVisible(true); }}>
              <Ionicons name="cloud-download-outline" size={18} color={THEME.cyan} />
              <Text style={styles.actionBtnText}>Restore Backup</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About App</Text>
          <InfoRow label="App Name" value="Workout Tracker" />
          <InfoRow label="Engine" value="Dynamic Progressive Overload" />
          <InfoRow label="Storage" value="Local SQLite (Offline-First)" />
          <InfoRow label="Version" value="2.0.0" />
        </View>

        {/* Danger Zone */}
        <View style={[styles.section, styles.dangerSection]}>
          <Text style={[styles.sectionTitle, { color: THEME.accent }]}>Danger Zone</Text>
          <TouchableOpacity style={styles.dangerBtn} onPress={handleReset}>
            <Ionicons name="trash-outline" size={18} color={THEME.accent} />
            <Text style={styles.dangerBtnText}>Reset All Progress</Text>
          </TouchableOpacity>
          <Text style={styles.hint}>Permanently clears completions, weights, notes, and restores defaults.</Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Regenerate / Edit Profile Modal ────────────────────────────── */}
      <Modal
        visible={profileModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { maxHeight: '92%' }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="sparkles" size={20} color={THEME.neon} />
                <Text style={styles.modalTitle}>Regenerate Program & Profile</Text>
              </View>
              <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Goal Selector */}
              <Text style={styles.label}>Primary Goal</Text>
              <View style={styles.goalPillsRow}>
                {GOALS.map(g => {
                  const isSel = editGoal === g.id;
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
                      <Ionicons name={g.icon} size={16} color={isSel ? g.color : THEME.textSecondary} />
                      <Text style={[styles.goalPillText, isSel && { color: g.color, fontWeight: 'bold' }]}>
                        {g.title.split(' ')[0]}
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
                onPress={handleSaveProfile}
              >
                <Ionicons name="checkmark" size={20} color={THEME.background} />
                <Text style={styles.saveProfileBtnText}>Regenerate & Apply Plan</Text>
              </TouchableOpacity>
              <View style={{ height: 30 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ── Export Backup Modal ────────────────────────────────────────── */}
      <Modal
        visible={exportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setExportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="cloud-upload" size={20} color={THEME.neon} />
                <Text style={styles.modalTitle}>Database Backup Export</Text>
              </View>
              <TouchableOpacity onPress={() => setExportModalVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.hint}>
              Copy or share this JSON string to back up your progress or move it to another device.
            </Text>

            <TextInput
              style={[styles.input, styles.jsonBox]}
              value={backupJsonText}
              multiline
              editable={false}
              selectTextOnFocus
            />

            <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
              <TouchableOpacity
                style={[styles.actionBtn, { flex: 1, backgroundColor: THEME.neon, borderColor: THEME.neon }]}
                onPress={handleShareBackup}
              >
                <Ionicons name="share-outline" size={18} color={THEME.background} />
                <Text style={[styles.actionBtnText, { color: THEME.background, fontWeight: 'bold' }]}>
                  Share / Save Backup
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Import Backup Modal ────────────────────────────────────────── */}
      <Modal
        visible={importModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setImportModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="cloud-download" size={20} color={THEME.cyan} />
                <Text style={styles.modalTitle}>Restore Database Backup</Text>
              </View>
              <TouchableOpacity onPress={() => setImportModalVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.hint}>
              Paste your previously exported JSON backup below. This will replace existing database records.
            </Text>

            <TextInput
              style={[styles.input, styles.jsonBox, importError ? { borderColor: THEME.accent } : null]}
              value={importJsonText}
              onChangeText={t => { setImportJsonText(t); setImportError(''); }}
              placeholder="Paste JSON backup data here..."
              placeholderTextColor={THEME.textMuted}
              multiline
            />

            {importError ? <Text style={styles.errorText}>{importError}</Text> : null}

            <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
              <TouchableOpacity
                style={[styles.actionBtn, { flex: 1, backgroundColor: THEME.cyan, borderColor: THEME.cyan }]}
                onPress={handleImportBackup}
              >
                <Ionicons name="checkmark-done" size={18} color={THEME.background} />
                <Text style={[styles.actionBtnText, { color: THEME.background, fontWeight: 'bold' }]}>
                  Restore Database
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Notes Modal */}
      <Modal visible={notesVisible} transparent animationType="slide" onRequestClose={() => setNotesVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Workout Notes History</Text>
              <TouchableOpacity onPress={() => setNotesVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>
            {notes.length === 0 ? (
              <Text style={styles.emptyText}>No workout notes logged yet.</Text>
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

      {/* Reset Confirmation Dialog */}
      <ConfirmModal
        visible={resetModalVisible}
        onClose={() => setResetModalVisible(false)}
        onConfirm={performReset}
        title="Reset All Progress?"
        subtitle="This will permanently delete your entire workout and nutrition history. This cannot be undone."
        icon="alert-circle"
        iconColor={THEME.accent}
        items={[
          'All completed workout days and logged sets',
          'Meal completions and personalized nutrition targets',
          'Daily hydration logs and water history',
          'Body weight logs, milestones, and BMI history',
          'Daily workout notes and weekly reflections',
        ]}
        confirmText="Reset Everything"
        confirmIcon="trash"
        confirmColor={THEME.accent}
        cancelText="Keep My Progress"
        isDestructive
      />

      {/* Recalculated Plan Success Dialog */}
      <ConfirmModal
        visible={recalcModalVisible}
        onClose={() => setRecalcModalVisible(false)}
        onConfirm={() => setRecalcModalVisible(false)}
        title="Program Regenerated! 🚀"
        subtitle="Your personalized schedule, exercise routine, and macro targets have been successfully updated."
        icon="sparkles"
        iconColor={THEME.neon}
        isDestructive={false}
        singleButton
        confirmText="Let's Crush It! 💪"
        confirmIcon="checkmark-circle"
        confirmColor={THEME.neon}
        confirmTextColor={THEME.background}
        type="success"
      >
        {savedTargetsSummary && (
          <View style={styles.recalcStatsCard}>
            <View style={styles.recalcStatsGrid}>
              <View style={styles.recalcStatItem}>
                <Ionicons name="flame" size={20} color={THEME.neon} />
                <Text style={styles.recalcStatVal}>{savedTargetsSummary.calories}</Text>
                <Text style={styles.recalcStatLbl}>kcal / day</Text>
              </View>
              <View style={styles.recalcStatItem}>
                <Ionicons name="barbell" size={20} color={THEME.orange} />
                <Text style={[styles.recalcStatVal, { color: THEME.orange }]}>{savedTargetsSummary.protein}g</Text>
                <Text style={styles.recalcStatLbl}>Protein</Text>
              </View>
              <View style={styles.recalcStatItem}>
                <Ionicons name="water" size={20} color={THEME.cyan} />
                <Text style={[styles.recalcStatVal, { color: THEME.cyan }]}>{savedTargetsSummary.water}L</Text>
                <Text style={styles.recalcStatLbl}>Water</Text>
              </View>
            </View>
            <View style={styles.recalcSubRow}>
              <Text style={styles.recalcSubText}>
                {savedTargetsSummary.daysPerWeek} Days/Wk ({savedTargetsSummary.split}) · BMI: <Text style={{ color: THEME.neon, fontWeight: 'bold' }}>{savedTargetsSummary.bmi}</Text> ({savedTargetsSummary.bmiLabel})
              </Text>
            </View>
          </View>
        )}
      </ConfirmModal>

      {/* Themed Feedback / Alert Dialog */}
      <ConfirmModal
        visible={infoModal.visible}
        onClose={() => setInfoModal(prev => ({ ...prev, visible: false }))}
        onConfirm={() => setInfoModal(prev => ({ ...prev, visible: false }))}
        title={infoModal.title}
        subtitle={infoModal.subtitle}
        icon={infoModal.icon}
        iconColor={infoModal.color}
        isDestructive={false}
        singleButton
        confirmText="Got It"
        confirmIcon="checkmark"
        confirmColor={infoModal.color}
        confirmTextColor={infoModal.color === THEME.neon ? THEME.background : '#ffffff'}
        type={infoModal.type}
      />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  label: { color: THEME.textSecondary, fontSize: FONTS.sm },
  value: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
    backgroundColor: THEME.panel,
  },
  backBtn: { padding: 4, marginRight: 8 },
  screenTitle: { flex: 1, color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold', textAlign: 'center' },
  content: { padding: SPACING.md },
  contentTablet: { maxWidth: 720, alignSelf: 'center', width: '100%' },
  section: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  sectionTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { color: THEME.text, fontSize: FONTS.md, fontWeight: 'bold' },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: THEME.neon,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.sm,
  },
  editProfileBtnText: { color: THEME.background, fontSize: FONTS.xs, fontWeight: 'bold' },
  waterRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  waterInput: {
    width: 60,
    backgroundColor: THEME.panel,
    color: THEME.text,
    borderRadius: RADII.sm,
    padding: 10,
    fontSize: FONTS.lg,
    fontWeight: 'bold',
    textAlign: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  waterUnit: { color: THEME.textSecondary, fontSize: FONTS.sm, flex: 1 },
  saveBtn: { backgroundColor: THEME.neon, paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADII.sm },
  saveBtnText: { color: THEME.background, fontWeight: 'bold' },
  hint: { color: THEME.textMuted, fontSize: FONTS.xs, lineHeight: 18 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: THEME.panel,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  actionBtnText: { flex: 1, color: THEME.text, fontSize: FONTS.sm },
  dangerSection: { borderColor: THEME.accent + '44' },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: THEME.accent + '18',
    padding: 14,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.accent + '44',
    marginBottom: SPACING.sm,
  },
  dangerBtnText: { color: THEME.accent, fontWeight: '600', fontSize: FONTS.sm },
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
  emptyText: { color: THEME.textSecondary, textAlign: 'center', fontSize: FONTS.sm, paddingVertical: SPACING.lg },
  noteCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  noteHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  noteWeekDay: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: '600' },
  noteDate: { color: THEME.textMuted, fontSize: FONTS.xs },
  noteText: { color: THEME.text, fontSize: FONTS.sm, lineHeight: 20 },

  // Edit Modal Styles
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

  // JSON Box
  jsonBox: {
    height: 160,
    textAlignVertical: 'top',
    fontSize: FONTS.xs,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginTop: SPACING.sm,
  },
  errorText: {
    color: THEME.accent,
    fontSize: FONTS.xs,
    marginTop: 6,
  },

  // Recalculated Success Stats Card
  recalcStatsCard: {
    width: '100%',
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.neon + '44',
    padding: 12,
    marginBottom: SPACING.md,
  },
  recalcStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 6,
  },
  recalcStatItem: { alignItems: 'center', gap: 2 },
  recalcStatVal: { color: THEME.neon, fontSize: FONTS.lg, fontWeight: '800' },
  recalcStatLbl: { color: THEME.textSecondary, fontSize: FONTS.xs },
  recalcSubRow: {
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    paddingTop: 8,
    marginTop: 6,
    alignItems: 'center',
  },
  recalcSubText: { color: THEME.textSecondary, fontSize: FONTS.xs, textAlign: 'center' },
});
