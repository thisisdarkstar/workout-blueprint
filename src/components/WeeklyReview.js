import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';

export default function WeeklyReview() {
  const { currentDay, weeklyReview, saveReview } = useApp();
  const [visible, setVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [reflection, setReflection] = useState('');

  const isSunday = currentDay === 6;

  useEffect(() => {
    if (visible && weeklyReview) {
      setRating(weeklyReview.rating || 0);
      setReflection(weeklyReview.reflection || '');
    } else if (visible) {
      setRating(0);
      setReflection('');
    }
  }, [visible]);

  async function handleSave() {
    await saveReview(rating, reflection);
    setVisible(false);
  }

  if (!isSunday) return null;

  return (
    <>
      <TouchableOpacity style={styles.banner} onPress={() => setVisible(true)}>
        <Ionicons name="star" size={18} color={THEME.orange} />
        <Text style={styles.bannerText}>Weekly Review – Tap to {weeklyReview ? 'edit' : 'complete'}</Text>
        <Ionicons name="chevron-forward" size={16} color={THEME.textSecondary} />
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>Weekly Review ⭐</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.question}>How was this week overall?</Text>
            <View style={styles.emojiRow}>
              {[
                { val: 1, emoji: '😔', label: 'Terrible' },
                { val: 2, emoji: '😐', label: 'Okay' },
                { val: 3, emoji: '🙂', label: 'Good' },
                { val: 4, emoji: '💪', label: 'Strong' },
                { val: 5, emoji: '🔥', label: 'Amazing' },
              ].map(({ val, emoji, label }) => (
                <TouchableOpacity
                  key={val}
                  style={[styles.emojiBtn, rating === val && styles.emojiBtnSelected]}
                  onPress={() => { Haptics.selectionAsync(); setRating(val); }}
                >
                  <Text style={styles.emojiChar}>{emoji}</Text>
                  <Text style={[styles.emojiLabel, rating === val && { color: THEME.orange }]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.reflectionLabel}>Reflection (optional)</Text>
            <TextInput
              style={styles.reflectionInput}
              value={reflection}
              onChangeText={setReflection}
              placeholder="What went well? What can improve? How do you feel?"
              placeholderTextColor={THEME.textMuted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[styles.saveBtn, rating === 0 && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={rating === 0}
            >
              <Text style={styles.saveBtnText}>Save Review</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: THEME.orange + '18', borderRadius: 10, padding: 14,
    marginHorizontal: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: THEME.orange + '44',
  },
  bannerText: { flex: 1, color: THEME.orange, fontWeight: '600', fontSize: FONTS.sm },
  overlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  sheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, paddingBottom: 36 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  title: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  question: { color: THEME.text, fontSize: FONTS.md, marginBottom: SPACING.md, textAlign: 'center' },
  emojiRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 4, marginBottom: SPACING.md },
  emojiBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12,
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border,
  },
  emojiBtnSelected: { backgroundColor: THEME.orange + '22', borderColor: THEME.orange },
  emojiChar: { fontSize: 26 },
  emojiLabel: { color: THEME.textSecondary, fontSize: 9, marginTop: 3, fontWeight: '600' },
  reflectionLabel: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '600', marginBottom: 6 },
  reflectionInput: {
    backgroundColor: THEME.card, color: THEME.text, borderRadius: 10,
    padding: 12, fontSize: FONTS.md, borderWidth: 1, borderColor: THEME.border,
    minHeight: 100, textAlignVertical: 'top', marginBottom: SPACING.md,
  },
  saveBtn: { padding: 16, borderRadius: 12, backgroundColor: THEME.orange, alignItems: 'center' },
  saveBtnDisabled: { opacity: 0.4 },
  saveBtnText: { color: THEME.background, fontWeight: 'bold', fontSize: FONTS.md },
});
