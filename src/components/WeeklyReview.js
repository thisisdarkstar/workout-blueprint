import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';

export default function WeeklyReview() {
  const { currentDay, weeklyReview, saveReview } = useApp();
  const [visible, setVisible] = useState(false);
  const [rating, setRating] = useState(0);
  const [reflection, setReflection] = useState('');

  const isSunday = currentDay === 6;

  useEffect(() => {
    if (weeklyReview) {
      setRating(weeklyReview.rating || 0);
      setReflection(weeklyReview.reflection || '');
    }
  }, [weeklyReview, visible]);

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
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map(s => (
                <TouchableOpacity key={s} onPress={() => setRating(s)}>
                  <Ionicons
                    name={s <= rating ? 'star' : 'star-outline'}
                    size={40}
                    color={s <= rating ? THEME.orange : THEME.border}
                  />
                </TouchableOpacity>
              ))}
            </View>
            {rating > 0 && (
              <Text style={styles.ratingLabel}>
                {['', 'Tough week', 'Getting there', 'Solid work', 'Great week!', 'Crushing it! 🔥'][rating]}
              </Text>
            )}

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
  stars: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 8 },
  ratingLabel: { color: THEME.orange, textAlign: 'center', fontSize: FONTS.md, fontWeight: '600', marginBottom: SPACING.md },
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
