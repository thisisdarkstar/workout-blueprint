import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';

export default function StepDate({
  startDate,
  onChangeStartDate,
  dateError,
  onSetToday,
}) {
  return (
    <View style={styles.card}>
      <View style={styles.stepBadge}>
        <Ionicons name="calendar" size={16} color={THEME.neon} />
        <Text style={styles.stepBadgeText}>Timeline Setup</Text>
      </View>
      <Text style={styles.cardTitle}>When are you starting?</Text>
      <Text style={styles.cardSub}>
        We align your 16-week progression, weekly cycles, and streaks from this day forward.
      </Text>

      <Text style={styles.label}>Start Date (YYYY-MM-DD)</Text>
      <View style={styles.dateInputRow}>
        <TextInput
          style={[styles.input, { flex: 1 }, dateError ? styles.inputError : null]}
          value={startDate}
          onChangeText={onChangeStartDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={THEME.textMuted}
          keyboardType="numeric"
          maxLength={10}
        />
        <TouchableOpacity
          style={styles.todayBtn}
          onPress={onSetToday}
          activeOpacity={0.75}
        >
          <Ionicons name="flash-outline" size={16} color={THEME.neon} />
          <Text style={styles.todayBtnText}>Today</Text>
        </TouchableOpacity>
      </View>
      {dateError ? <Text style={styles.errorText}>{dateError}</Text> : null}

      <View style={styles.infoBanner}>
        <Ionicons name="information-circle-outline" size={18} color={THEME.cyan} />
        <Text style={styles.infoBannerText}>
          Selecting today sets you at Week 1, Day 1 right now. You can adjust this anytime in Settings.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: THEME.border,
    ...SHADOWS.sm,
  },
  stepBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.sm,
    backgroundColor: THEME.surfaceHighlight,
    alignSelf: 'flex-start',
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.neon + '33',
  },
  stepBadgeText: {
    color: THEME.neon,
    fontSize: FONTS.xs,
    fontWeight: '700',
  },
  cardTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.sm,
    lineHeight: 20,
    marginBottom: SPACING.lg,
  },
  label: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
    marginBottom: 6,
  },
  dateInputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    alignItems: 'center',
  },
  input: {
    backgroundColor: THEME.panel,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: RADII.md,
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '600',
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
  },
  inputError: {
    borderColor: THEME.danger || '#ff4444',
  },
  todayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: THEME.surfaceHighlight,
    borderWidth: 1,
    borderColor: THEME.neon + '44',
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
  },
  todayBtnText: {
    color: THEME.neon,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  errorText: {
    color: THEME.danger || '#ff4444',
    fontSize: FONTS.xs,
    marginTop: 4,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: SPACING.md,
    backgroundColor: THEME.cyan + '10',
    borderRadius: RADII.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.cyan + '33',
  },
  infoBannerText: {
    color: THEME.cyan,
    fontSize: FONTS.xs,
    flex: 1,
    lineHeight: 16,
  },
});
