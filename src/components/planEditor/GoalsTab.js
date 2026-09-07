import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
} from 'react-native';
import { THEME, FONTS, SPACING } from '../../constants/theme';

export default function GoalsTab({ goal, setGoal }) {
  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabInner} showsVerticalScrollIndicator={false}>
      <Text style={styles.goalsHint}>
        Set your personal goal for this program. This appears on your profile and helps keep you motivated.
      </Text>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>YOUR GOAL</Text>
        <TextInput
          style={[styles.textInput, styles.goalInput]}
          value={goal}
          onChangeText={setGoal}
          placeholder="e.g. Build boxing fitness, lose 10kg, improve stamina..."
          placeholderTextColor={THEME.textMuted}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabContent: { flex: 1 },
  tabInner: { padding: SPACING.md },
  goalsHint: { color: THEME.textSecondary, fontSize: FONTS.sm, lineHeight: 20, marginBottom: 16 },
  inputGroup: { marginBottom: 12 },
  inputLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, marginBottom: 6, fontWeight: 'bold' },
  textInput: {
    backgroundColor: THEME.card, color: THEME.text, borderRadius: 8,
    padding: 12, fontSize: FONTS.md, borderWidth: 1, borderColor: THEME.border,
  },
  goalInput: { minHeight: 120, textAlignVertical: 'top', lineHeight: 22 },
});
