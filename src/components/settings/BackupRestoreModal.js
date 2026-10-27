import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Modal, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII } from '../../constants/theme';
import { pickBackupFile, validateBackupData } from '../../utils/backupManager';

export function ExportBackupModal({
  visible,
  onClose,
  fileMeta,
  onSaveToFolder,
  onShareFile,
  onCopyClipboard,
}) {
  const [showRawJson, setShowRawJson] = useState(false);
  const [savingFolder, setSavingFolder] = useState(false);

  async function handleFolderPress() {
    setSavingFolder(true);
    try {
      await onSaveToFolder();
    } finally {
      setSavingFolder(false);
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
        <View style={styles.modalSheet}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={styles.iconCircle}>
                <Ionicons name="cloud-upload" size={20} color={THEME.neon} />
              </View>
              <Text style={styles.modalTitle}>Export Database Backup</Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Ionicons name="close" size={22} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>
            Your backup is generated as a physical <Text style={{ color: THEME.neon, fontWeight: 'bold' }}>.json</Text> file. You can save it directly to your device storage or share it.
          </Text>

          {/* File Card */}
          <View style={styles.fileCard}>
            <View style={styles.fileCardIcon}>
              <Ionicons name="document-text" size={24} color={THEME.neon} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fileName} numberOfLines={1} ellipsizeMode="middle">
                {fileMeta?.fileName || 'workout_blueprint_backup.json'}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <Text style={styles.fileSubtext}>{fileMeta?.sizeKb || '0'} KB</Text>
                <Text style={styles.fileDot}>•</Text>
                <View style={styles.formatPill}>
                  <Text style={styles.formatPillText}>JSON FILE</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Primary Actions */}
          <View style={styles.actionsContainer}>
            {Platform.OS === 'android' && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.primaryBtn]}
                onPress={handleFolderPress}
                disabled={savingFolder}
                activeOpacity={0.8}
              >
                {savingFolder ? (
                  <ActivityIndicator size="small" color={THEME.background} />
                ) : (
                  <>
                    <Ionicons name="folder-open" size={18} color={THEME.background} />
                    <Text style={styles.primaryBtnText}>Save to Folder (Downloads)</Text>
                  </>
                )}
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionBtn, styles.secondaryBtn]}
              onPress={onShareFile}
              activeOpacity={0.8}
            >
              <Ionicons name="share-outline" size={18} color={THEME.text} />
              <Text style={styles.secondaryBtnText}>Share / Save via File Manager</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.outlineBtn]}
              onPress={onCopyClipboard}
              activeOpacity={0.8}
            >
              <Ionicons name="copy-outline" size={16} color={THEME.textSecondary} />
              <Text style={styles.outlineBtnText}>Copy JSON to Clipboard</Text>
            </TouchableOpacity>
          </View>

          {/* Collapsible Raw JSON Viewer */}
          <TouchableOpacity
            style={styles.toggleRow}
            onPress={() => setShowRawJson(!showRawJson)}
          >
            <Text style={styles.toggleText}>
              {showRawJson ? 'Hide Raw JSON' : 'View Raw JSON Data'}
            </Text>
            <Ionicons
              name={showRawJson ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={THEME.textMuted}
            />
          </TouchableOpacity>

          {showRawJson && (
            <ScrollView
              style={[styles.input, styles.jsonBox]}
              contentContainerStyle={{ paddingBottom: 6 }}
              nestedScrollEnabled
            >
              <Text selectable style={styles.jsonText}>
                {fileMeta?.jsonStr || ''}
              </Text>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

export function RestoreBackupModal({
  visible,
  onClose,
  onRestore,
  importError,
  setImportError,
}) {
  const [pickedFile, setPickedFile] = useState(null);
  const [showManualPaste, setShowManualPaste] = useState(false);
  const [manualText, setManualText] = useState('');
  const [isReading, setIsReading] = useState(false);

  function resetState() {
    setPickedFile(null);
    setShowManualPaste(false);
    setManualText('');
    setImportError('');
  }

  function handleClose() {
    resetState();
    onClose();
  }

  async function handlePickDocument() {
    setIsReading(true);
    setImportError('');
    try {
      const res = await pickBackupFile();
      if (res.success) {
        setPickedFile(res);
      } else if (res.reason !== 'cancelled') {
        setImportError(res.error || 'Failed to open backup file.');
      }
    } finally {
      setIsReading(false);
    }
  }

  async function handleRestorePicked() {
    if (!pickedFile?.parsedData) return;
    await onRestore(pickedFile.parsedData);
  }

  async function handleRestoreManual() {
    const raw = manualText.trim();
    if (!raw) {
      setImportError('Please enter backup JSON data.');
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      validateBackupData(parsed);
      await onRestore(parsed);
    } catch (err) {
      setImportError('Invalid backup: ' + (err.message || 'Unable to parse JSON.'));
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(56, 189, 248, 0.12)' }]}>
                <Ionicons name="cloud-download" size={20} color={THEME.cyan} />
              </View>
              <Text style={styles.modalTitle}>Restore Database Backup</Text>
            </View>
            <TouchableOpacity onPress={handleClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
              <Ionicons name="close" size={22} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>
            Select a previously exported <Text style={{ color: THEME.neon, fontWeight: 'bold' }}>.json</Text> backup file from your device to restore workouts, weights, and plans.
          </Text>

          {/* Document Picker Primary Button */}
          <TouchableOpacity
            style={[styles.actionBtn, styles.pickerBtn]}
            onPress={handlePickDocument}
            disabled={isReading}
            activeOpacity={0.8}
          >
            {isReading ? (
              <ActivityIndicator size="small" color={THEME.neon} />
            ) : (
              <>
                <Ionicons name="folder-open" size={20} color={THEME.neon} />
                <Text style={styles.pickerBtnText}>Choose Backup File (.json)</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Picked File Preview Card */}
          {pickedFile && (
            <View style={styles.previewCard}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Ionicons name="checkmark-circle" size={22} color={THEME.emerald} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileName} numberOfLines={1} ellipsizeMode="middle">
                    {pickedFile.fileName}
                  </Text>
                  <Text style={styles.fileSubtext}>
                    Size: {pickedFile.fileSize} • v{pickedFile.summary?.version}
                  </Text>
                </View>
              </View>

              <View style={styles.summaryStatsRow}>
                <View style={styles.summaryStatItem}>
                  <Text style={styles.summaryStatNum}>{pickedFile.summary?.workoutsCount ?? 0}</Text>
                  <Text style={styles.summaryStatLabel}>Workouts</Text>
                </View>
                <View style={styles.summaryStatItem}>
                  <Text style={styles.summaryStatNum}>{pickedFile.summary?.weightsCount ?? 0}</Text>
                  <Text style={styles.summaryStatLabel}>Weight Logs</Text>
                </View>
                <View style={styles.summaryStatItem}>
                  <Text style={styles.summaryStatNum}>{pickedFile.summary?.notesCount ?? 0}</Text>
                  <Text style={styles.summaryStatLabel}>Notes</Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.actionBtn, styles.primaryBtn, { marginTop: SPACING.md }]}
                onPress={handleRestorePicked}
                activeOpacity={0.8}
              >
                <Ionicons name="refresh" size={18} color={THEME.background} />
                <Text style={styles.primaryBtnText}>Restore This Backup</Text>
              </TouchableOpacity>
            </View>
          )}

          {importError ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={THEME.rose} />
              <Text style={styles.errorText}>{importError}</Text>
            </View>
          ) : null}

          {/* Accordion for Manual Paste */}
          <TouchableOpacity
            style={styles.toggleRow}
            onPress={() => setShowManualPaste(!showManualPaste)}
          >
            <Text style={styles.toggleText}>
              {showManualPaste ? 'Hide Manual JSON Input' : 'Or Paste JSON Manually'}
            </Text>
            <Ionicons
              name={showManualPaste ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={THEME.textMuted}
            />
          </TouchableOpacity>

          {showManualPaste && (
            <View style={{ marginTop: SPACING.sm }}>
              <TextInput
                style={[styles.input, styles.jsonBox]}
                value={manualText}
                onChangeText={t => { setManualText(t); setImportError(''); }}
                placeholder="Paste raw JSON backup text here..."
                placeholderTextColor={THEME.textMuted}
                multiline
                scrollEnabled
              />
              <TouchableOpacity
                style={[styles.actionBtn, styles.secondaryBtn, { marginTop: SPACING.sm }]}
                onPress={handleRestoreManual}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark-done" size={18} color={THEME.text} />
                <Text style={styles.secondaryBtnText}>Restore From Text</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: '#000000bb',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: THEME.panel,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
    padding: SPACING.lg,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '700',
  },
  hint: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    lineHeight: 18,
    marginBottom: SPACING.md,
  },
  fileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  fileCardIcon: {
    width: 44,
    height: 44,
    borderRadius: RADII.sm,
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fileName: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '600',
  },
  fileSubtext: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
  },
  fileDot: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
  },
  formatPill: {
    backgroundColor: 'rgba(56, 189, 248, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  formatPillText: {
    color: THEME.neon,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  actionsContainer: {
    gap: 10,
    marginBottom: SPACING.sm,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.md,
  },
  primaryBtn: {
    backgroundColor: THEME.neon,
  },
  primaryBtnText: {
    color: THEME.background,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  secondaryBtnText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '600',
  },
  outlineBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 10,
  },
  outlineBtnText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '500',
  },
  pickerBtn: {
    backgroundColor: 'rgba(56, 189, 248, 0.08)',
    borderWidth: 1.5,
    borderColor: THEME.neon,
    borderStyle: 'dashed',
    paddingVertical: 18,
    marginBottom: SPACING.sm,
  },
  pickerBtnText: {
    color: THEME.neon,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  previewCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  summaryStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  summaryStatItem: {
    alignItems: 'center',
  },
  summaryStatNum: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
  },
  summaryStatLabel: {
    color: THEME.textMuted,
    fontSize: 10,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    marginTop: 4,
  },
  toggleText: {
    color: THEME.textMuted,
    fontSize: FONTS.xs,
    fontWeight: '500',
  },
  input: {
    backgroundColor: THEME.card,
    color: THEME.text,
    borderRadius: RADII.sm,
    padding: 10,
    fontSize: FONTS.xs,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  jsonBox: {
    height: 140,
    textAlignVertical: 'top',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginTop: SPACING.xs,
  },
  jsonText: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs - 1,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    lineHeight: 16,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(244, 63, 94, 0.1)',
    borderRadius: RADII.sm,
    padding: 10,
    marginBottom: SPACING.sm,
  },
  errorText: {
    color: THEME.rose,
    fontSize: FONTS.xs,
    flex: 1,
  },
});
