import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, Modal, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII } from '../../constants/theme';

export function ExportBackupModal({
  visible,
  onClose,
  backupJsonText,
  onShare,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalSheet, { maxHeight: '85%' }]}>
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="cloud-upload" size={20} color={THEME.neon} />
              <Text style={styles.modalTitle}>Database Backup Export</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>
            Copy or share this JSON string to back up your progress or move it to another device.
          </Text>

          <ScrollView
            style={[styles.input, styles.jsonBox]}
            contentContainerStyle={{ paddingBottom: 4 }}
            nestedScrollEnabled
            showsVerticalScrollIndicator
          >
            <Text selectable style={styles.jsonText}>
              {backupJsonText}
            </Text>
          </ScrollView>

          <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
            <TouchableOpacity
              style={[styles.actionBtn, { flex: 1, backgroundColor: THEME.neon, borderColor: THEME.neon }]}
              onPress={onShare}
              activeOpacity={0.8}
            >
              <Ionicons name="cloud-upload" size={18} color={THEME.background} />
              <Text style={[styles.actionBtnText, { color: THEME.background, fontWeight: 'bold' }]}>
                Export Backup
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function RestoreBackupModal({
  visible,
  onClose,
  importJsonText,
  onChangeJsonText,
  onRestore,
  importError,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalSheet, { maxHeight: '85%' }]}>
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="cloud-download" size={20} color={THEME.cyan} />
              <Text style={styles.modalTitle}>Restore Database Backup</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>
            Paste your previously exported JSON backup below. This will replace existing database records.
          </Text>

          <TextInput
            style={[styles.input, styles.jsonBox, importError ? { borderColor: THEME.accent } : null]}
            value={importJsonText}
            onChangeText={onChangeJsonText}
            placeholder="Paste JSON backup data here..."
            placeholderTextColor={THEME.textMuted}
            multiline
            scrollEnabled
          />

          {importError ? <Text style={styles.errorText}>{importError}</Text> : null}

          <View style={{ flexDirection: 'row', gap: SPACING.sm, marginTop: SPACING.md }}>
            <TouchableOpacity
              style={[styles.actionBtn, { flex: 1, backgroundColor: THEME.cyan, borderColor: THEME.cyan }]}
              onPress={onRestore}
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
  hint: { color: THEME.textMuted, fontSize: FONTS.xs, lineHeight: 18 },
  input: {
    backgroundColor: THEME.card,
    color: THEME.text,
    borderRadius: RADII.sm,
    padding: 10,
    fontSize: FONTS.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  jsonBox: {
    height: 260,
    textAlignVertical: 'top',
    fontSize: FONTS.xs,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginTop: SPACING.sm,
  },
  jsonText: {
    color: THEME.text,
    fontSize: FONTS.xs,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    lineHeight: FONTS.xs + 6,
  },
  errorText: {
    color: THEME.accent,
    fontSize: FONTS.xs,
    marginTop: 6,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: THEME.panel,
    padding: 12,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  actionBtnText: { color: THEME.text, fontSize: FONTS.sm },
});
