import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, ScrollView, Keyboard } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import { DAYS } from '../data/workoutData';

const QUICK_TAGS = [
  '💪 Felt Strong',
  '⚡ High Energy',
  '🥊 Fast Hands',
  '🔥 Great Pump',
  '😴 Low Energy',
  '🩹 Sore Joints',
];

export default function DailyNotes({ visible: controlledVisible, onClose, hideFab = false }) {
  const { currentWeek, currentDay, dailyNote, saveNote } = useApp();
  const [internalVisible, setInternalVisible] = useState(false);
  const [text, setText] = useState('');

  const isControlled = controlledVisible !== undefined;
  const visible = isControlled ? controlledVisible : internalVisible;

  const handleClose = () => {
    Keyboard.dismiss();
    if (isControlled) {
      onClose?.();
    } else {
      setInternalVisible(false);
    }
  };

  useEffect(() => {
    if (visible) setText(dailyNote?.note || '');
  }, [dailyNote, visible]);

  function addTag(tag) {
    Haptics.selectionAsync();
    setText(prev => (prev.trim() ? `${prev.trim()}\n${tag}` : tag));
  }

  async function handleSave() {
    Keyboard.dismiss();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await saveNote(text);
    handleClose();
  }

  const hasNote = !!dailyNote?.note;

  return (
    <>
      {!hideFab && (
        <TouchableOpacity
          style={[styles.fab, hasNote && styles.fabActive]}
          onPress={() => setInternalVisible(true)}
        >
          <Ionicons name={hasNote ? 'document-text' : 'document-text-outline'} size={22} color={THEME.background} />
        </TouchableOpacity>
      )}

      <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
        <View style={styles.overlay}>
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <View style={styles.sheet}>
              <View style={styles.header}>
                <View>
                  <Text style={styles.title}>Daily Notes</Text>
                  <Text style={styles.subtitle}>Week {currentWeek} • {DAYS[currentDay]}</Text>
                </View>
                <TouchableOpacity onPress={handleClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close" size={24} color={THEME.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Quick Mood & Energy Chips */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.tagsScroll}
                keyboardShouldPersistTaps="handled"
              >
                {QUICK_TAGS.map(tag => (
                  <TouchableOpacity
                    key={tag}
                    style={styles.tagChip}
                    onPress={() => addTag(tag)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.tagChipText}>{tag}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <TextInput
                style={styles.noteInput}
                value={text}
                onChangeText={setText}
                placeholder="How was today's workout? Energy levels, form notes, what you felt..."
                placeholderTextColor={THEME.textMuted}
                multiline
                numberOfLines={8}
                textAlignVertical="top"
                autoFocus
              />

              {dailyNote?.timestamp && (
                <Text style={styles.timestamp}>
                  Last saved: {new Date(dailyNote.timestamp).toLocaleString()}
                </Text>
              )}

              <View style={styles.buttons}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={handleClose}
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
                  <Text style={styles.saveBtnText}>Save Note</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', bottom: 144, right: 20, width: 52, height: 52,
    borderRadius: 26, backgroundColor: THEME.orange + 'dd', alignItems: 'center', justifyContent: 'center',
    elevation: 6,
  },
  fabActive: { backgroundColor: THEME.orange },
  overlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  sheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, paddingBottom: 36 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.md },
  title: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  subtitle: { color: THEME.textSecondary, fontSize: FONTS.sm, marginTop: 2 },
  tagsScroll: { marginBottom: 12 },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
    marginRight: 8,
  },
  tagChipText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  noteInput: {
    backgroundColor: THEME.card, color: THEME.text, borderRadius: 10,
    padding: 14, fontSize: FONTS.md, borderWidth: 1, borderColor: THEME.border,
    minHeight: 160, textAlignVertical: 'top', marginBottom: SPACING.sm,
  },
  timestamp: { color: THEME.textMuted, fontSize: FONTS.xs, marginBottom: SPACING.md },
  buttons: { flexDirection: 'row', gap: SPACING.sm },
  cancelBtn: { flex: 1, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: THEME.border, alignItems: 'center' },
  cancelBtnText: { color: THEME.textSecondary, fontWeight: '600' },
  saveBtn: { flex: 2, padding: 14, borderRadius: 10, backgroundColor: THEME.orange, alignItems: 'center' },
  saveBtnText: { color: THEME.background, fontWeight: 'bold' },
});
