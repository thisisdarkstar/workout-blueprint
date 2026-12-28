import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Share, Clipboard, useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../constants/theme';
import { getAllNotes } from '../database/db';
import ConfirmModal from '../components/ConfirmModal';
import RegeneratePlanModal from '../components/settings/RegeneratePlanModal';
import { ExportBackupModal, RestoreBackupModal } from '../components/settings/BackupRestoreModal';
import NotesHistoryModal from '../components/settings/NotesHistoryModal';
import {
  writeBackupToLocalStorage,
  saveBackupToFolder,
  shareBackupFile,
} from '../utils/backupManager';
import {
  EQUIPMENT_OPTIONS,
  SPLIT_OPTIONS,
  EXPERIENCE_LEVELS,
  DIET_PREFERENCES,
} from '../utils/planGenerator';
import Constants from 'expo-constants';
import appJson from '../../app.json';

const APP_VERSION = appJson?.expo?.version || Constants?.expoConfig?.version || '1.1.0';
const APP_BUILD = appJson?.expo?.android?.versionCode || Constants?.expoConfig?.android?.versionCode || 3;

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
  const [exportFileMeta, setExportFileMeta] = useState(null);
  const [importModalVisible, setImportModalVisible] = useState(false);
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

  useEffect(() => {
    setTempWaterTarget(String(waterTarget));
  }, [waterTarget]);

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

  async function handleSaveProfile(newProfile, summary) {
    await updateUserProfile(newProfile);
    setSavedTargetsSummary(summary);
    setProfileModalVisible(false);
    setRecalcModalVisible(true);
  }

  async function handleExportBackup() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const data = await exportBackup();
      const meta = await writeBackupToLocalStorage(data);
      setExportFileMeta(meta);
      setExportModalVisible(true);
    } catch (err) {
      setInfoModal({
        visible: true,
        title: 'Export Failed',
        subtitle: err?.message || 'Unable to generate backup file.',
        icon: 'alert-circle',
        color: THEME.rose,
        type: 'warning',
      });
    }
  }

  async function handleSaveToFolder() {
    if (!exportFileMeta) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    const res = await saveBackupToFolder(exportFileMeta.fileName, exportFileMeta.jsonStr);
    if (res.success) {
      setExportModalVisible(false);
      setInfoModal({
        visible: true,
        title: 'Backup Saved! 📁',
        subtitle: `Saved ${exportFileMeta.fileName} to your chosen device folder.`,
        icon: 'checkmark-circle',
        color: THEME.neon,
        type: 'success',
      });
    } else if (res.error) {
      setInfoModal({
        visible: true,
        title: 'Save Failed',
        subtitle: res.error,
        icon: 'alert-circle',
        color: THEME.rose,
        type: 'warning',
      });
    }
  }

  async function handleShareBackupFile() {
    if (!exportFileMeta) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await shareBackupFile(exportFileMeta.fileUri, exportFileMeta.fileName);
    } catch (err) {
      console.warn('Share error:', err);
    }
  }

  function handleCopyJsonClipboard() {
    if (!exportFileMeta?.jsonStr) return;
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    try {
      Clipboard.setString(exportFileMeta.jsonStr);
      setInfoModal({
        visible: true,
        title: 'Copied to Clipboard! 📋',
        subtitle: 'Full backup JSON text has been copied to your clipboard.',
        icon: 'copy-outline',
        color: THEME.neon,
        type: 'info',
      });
    } catch (e) {
      console.warn('Clipboard copy error:', e);
    }
  }

  async function handleRestoreData(parsedData) {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Heavy);
    try {
      const success = await restoreBackup(parsedData);
      if (success) {
        setImportModalVisible(false);
        setImportError('');
        setInfoModal({
          visible: true,
          title: 'Database Restored! 🎉',
          subtitle: 'All workouts, logs, weights, and customized plans have been safely restored.',
          icon: 'checkmark-done-circle',
          color: THEME.neon,
          type: 'success',
        });
      } else {
        setImportError('Failed to restore backup into database.');
      }
    } catch (err) {
      setImportError('Restore failed: ' + (err?.message || 'Database error.'));
    }
  }

  async function handleShareApp() {
    triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const shareMessage =
        `🔥 Crush your fitness goals with Workout Blueprint!\n\n` +
        `• Dynamic progressive overload routines\n` +
        `• Custom splits tailored to your goals\n` +
        `• Precision set & weight tracking\n` +
        `• Integrated smart rest timers & hydration tracking\n` +
        `• 100% offline & private — no ads, no paywalls\n\n` +
        `Build discipline and transform your training today! 💪🏋️‍♂️\n` +
        `Download now: https://play.google.com/store/apps/details?id=com.workout.blueprint`;

      await Share.share({
        message: shareMessage,
        title: 'Workout Blueprint - Discipline & Strength',
      });
    } catch (e) {
      console.warn('Share app error:', e);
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
        <TouchableOpacity
          onPress={() => {
            if (navigation?.canGoBack?.()) {
              navigation.goBack();
            } else {
              navigation.navigate('Workout');
            }
          }}
          style={styles.backBtn}
        >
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
            value={`${userProfile?.daysPerWeek || 6} Days/wk · ${SPLIT_OPTIONS.find(s => s.id === (userProfile?.split || userProfile?.splitType))?.label || 'Push / Pull / Legs + Abs'}`}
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
            value={`${userProfile?.gender === 'female' ? 'Female ♀' : 'Male ♂'} · ${userProfile?.age || 25} yrs · ${userProfile?.height || 175} cm · ${userProfile?.weight || 62} kg`}
          />
          {customPlan?.targets ? (
            <>
              <InfoRow
                label="Daily Training Target"
                value={`${customPlan.targets.trainingCalories} kcal (Rest: ${customPlan.targets.restCalories} kcal)`}
              />
              <InfoRow
                label="Nutrition Strategy"
                value="2:1 Periodization (2 Wks Deficit · 1 Wk Refeed)"
              />
              <InfoRow
                label="Target Macros"
                value={`P: ${customPlan.targets.proteinGrams}g · C: ${Math.round(customPlan.targets.carbGrams)}g · F: ${customPlan.targets.fatGrams}g · Fib: ${customPlan.targets.fiberGrams || 21}g`}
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
          <InfoRow
            label="Start Date"
            value={startDate ? (() => {
              const [y, m, d] = startDate.split('-').map(Number);
              return (y && m && d)
                ? new Date(y, m - 1, d).toLocaleDateString('en-IN')
                : new Date(startDate).toLocaleDateString('en-IN');
            })() : 'Not set'}
          />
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

        {/* Community & Share */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Share with Friends</Text>
          <Text style={[styles.hint, { marginBottom: SPACING.sm }]}>
            Inspire your training partners. Share Workout Blueprint and build discipline together.
          </Text>
          <TouchableOpacity style={styles.actionBtn} onPress={handleShareApp}>
            <Ionicons name="share-social-outline" size={18} color={THEME.neon} />
            <Text style={styles.actionBtnText}>Share Workout Blueprint</Text>
            <Ionicons name="chevron-forward" size={16} color={THEME.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About App</Text>
          <InfoRow label="App Name" value="Workout Blueprint" />
          <InfoRow label="Engine" value="Dynamic Progressive Overload" />
          <InfoRow label="Storage" value="Local SQLite (Offline-First)" />
          <InfoRow label="Version" value={`v${APP_VERSION} (Build ${APP_BUILD})`} />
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
      <RegeneratePlanModal
        visible={profileModalVisible}
        onClose={() => setProfileModalVisible(false)}
        userProfile={userProfile}
        onSave={handleSaveProfile}
      />

      {/* ── Export Backup Modal ────────────────────────────────────────── */}
      <ExportBackupModal
        visible={exportModalVisible}
        onClose={() => setExportModalVisible(false)}
        fileMeta={exportFileMeta}
        onSaveToFolder={handleSaveToFolder}
        onShareFile={handleShareBackupFile}
        onCopyClipboard={handleCopyJsonClipboard}
      />

      {/* ── Import Backup Modal ────────────────────────────────────────── */}
      <RestoreBackupModal
        visible={importModalVisible}
        onClose={() => setImportModalVisible(false)}
        onRestore={handleRestoreData}
        importError={importError}
        setImportError={setImportError}
      />

      {/* ── Notes History Modal ────────────────────────────────────────── */}
      <NotesHistoryModal
        visible={notesVisible}
        onClose={() => setNotesVisible(false)}
        notes={notes}
      />

      {/* ── Reset Confirmation Dialog ──────────────────────────────────── */}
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

      {/* ── Recalculated Plan Success Dialog ───────────────────────────── */}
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

      {/* ── Themed Feedback / Alert Dialog ─────────────────────────────── */}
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
  content: { padding: SPACING.md, paddingBottom: 130 },
  contentTablet: { maxWidth: 720, alignSelf: 'center', width: '100%' },
  section: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    ...SHADOWS.sm,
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
    backgroundColor: THEME.neon + '16',
    borderWidth: 1,
    borderColor: THEME.neon + '44',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  editProfileBtnText: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: 'bold' },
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
    borderColor: THEME.cardBorder,
  },
  waterUnit: { color: THEME.textSecondary, fontSize: FONTS.sm, flex: 1 },
  saveBtn: {
    backgroundColor: THEME.neon + '16',
    borderWidth: 1,
    borderColor: THEME.neon + '44',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: RADII.pill,
  },
  saveBtnText: { color: THEME.neon, fontWeight: 'bold' },
  hint: { color: THEME.textMuted, fontSize: FONTS.xs, lineHeight: 18 },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: THEME.panel,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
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
