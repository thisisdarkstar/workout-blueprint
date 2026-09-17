import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';

export default function ExerciseNoteModal({
  visible,
  onClose,
  exerciseName,
  noteText,
  onChangeText,
  onSave,
}) {
  function handleCancel() {
    Keyboard.dismiss();
    onClose?.();
  }

  function handleSave() {
    Keyboard.dismiss();
    onSave?.();
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Exercise Note</Text>
            <Text style={styles.modalSub} numberOfLines={1}>
              {exerciseName}
            </Text>

            <TextInput
              style={styles.modalInput}
              value={noteText}
              onChangeText={onChangeText}
              placeholder="e.g. Felt light, add 2.5kg next week, form was solid"
              placeholderTextColor={THEME.textMuted}
              multiline
              numberOfLines={4}
              autoFocus
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={handleCancel}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSave}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.7}
              >
                <Ionicons name="checkmark" size={16} color={THEME.background} />
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: SPACING.lg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: SPACING.lg,
    ...SHADOWS.md,
  },
  modalTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '700',
  },
  modalSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
    marginBottom: SPACING.md,
  },
  modalInput: {
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: RADII.md,
    color: THEME.text,
    fontSize: FONTS.sm,
    padding: SPACING.md,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  modalBtns: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  cancelBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
  },
  cancelBtnText: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    fontWeight: '600',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.neon,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
  },
  saveBtnText: {
    color: THEME.background,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
});
