import React from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';

export default function StepDate({
  startDate,
  onChangeStartDate,
  dateError,
  onSetToday,
  onOpenRestore,
}) {
  return (
    <View>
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
            Training weeks run Mon-Sun aligned to this start date—every Monday automatically rolls you into the next week.
          </Text>
        </View>
      </View>

      {/* Restore Backup Card Option */}
      {onOpenRestore && (
        <View style={styles.restoreCard}>
          <View style={styles.restoreHeaderRow}>
            <View style={styles.restoreIconBox}>
              <Ionicons name="cloud-download" size={20} color={THEME.cyan} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.restoreCardTitle}>Have an Existing Backup?</Text>
              <Text style={styles.restoreCardSub}>
                Import a previously saved .json backup file to resume all your workouts, weight logs, and custom plans.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.restoreBtn}
            onPress={onOpenRestore}
            activeOpacity={0.8}
          >
            <Ionicons name="folder-open-outline" size={17} color={THEME.background} />
            <Text style={styles.restoreBtnText}>Import Backup (.json)</Text>
          </TouchableOpacity>
        </View>
      )}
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
  restoreCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
    ...SHADOWS.sm,
  },
  restoreHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: SPACING.md,
  },
  restoreIconBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.25)',
  },
  restoreCardTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    marginBottom: 4,
  },
  restoreCardSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    lineHeight: 18,
  },
  restoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: THEME.cyan,
    borderRadius: RADII.md,
    paddingVertical: 12,
    ...SHADOWS.sm,
  },
  restoreBtnText: {
    color: THEME.background,
    fontSize: FONTS.sm,
    fontWeight: '800',
  },
});
