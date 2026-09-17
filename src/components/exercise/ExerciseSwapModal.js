import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import { EXERCISE_CATALOG } from '../../data/exerciseCatalog';

export default function ExerciseSwapModal({
  visible,
  onClose,
  currentExercise,
  alternatives = [],
  onSwap,
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.swapCard}>
          <View style={styles.swapHeader}>
            <View>
              <Text style={styles.swapTitle}>Substitute Exercise</Text>
              <Text style={styles.swapSub} numberOfLines={1}>
                Current: {currentExercise?.name}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.swapScroll} showsVerticalScrollIndicator={false}>
            {alternatives.map((altId) => {
              const alt = EXERCISE_CATALOG[altId];
              if (!alt) return null;

              return (
                <TouchableOpacity
                  key={altId}
                  style={styles.swapItem}
                  onPress={() => onSwap({
                    name: alt.name,
                    sets: currentExercise?.sets || '3',
                    reps: alt.defaultReps || currentExercise?.reps || '10',
                    duration: alt.defaultDuration || currentExercise?.duration || null,
                  })}
                  activeOpacity={0.7}
                >
                  <View style={styles.swapItemLeft}>
                    <Text style={styles.swapItemName}>{alt.name}</Text>
                    <View style={styles.swapTags}>
                      <View style={styles.swapTag}>
                        <Text style={styles.swapTagText}>{alt.equipment}</Text>
                      </View>
                      <View style={[styles.swapTag, { backgroundColor: THEME.cyan + '18' }]}>
                        <Text style={[styles.swapTagText, { color: THEME.cyan }]}>{alt.tier}</Text>
                      </View>
                    </View>
                    {alt.cues?.[0] && (
                      <Text style={styles.swapCue} numberOfLines={1}>• {alt.cues[0]}</Text>
                    )}
                  </View>
                  <Ionicons name="swap-horizontal" size={20} color={THEME.neon} />
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  swapCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: SPACING.lg,
    maxHeight: '75%',
    ...SHADOWS.lg,
  },
  swapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  swapTitle: {
    color: THEME.text,
    fontSize: FONTS.lg,
    fontWeight: '800',
  },
  swapSub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  swapScroll: {
    marginVertical: 4,
  },
  swapItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.surface,
    padding: SPACING.md,
    borderRadius: RADII.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  swapItemLeft: {
    flex: 1,
    marginRight: 10,
  },
  swapItemName: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    marginBottom: 4,
  },
  swapTags: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  swapTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: THEME.panel,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  swapTagText: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  swapCue: {
    color: THEME.textMuted,
    fontSize: 11,
    fontStyle: 'italic',
  },
});
