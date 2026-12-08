import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII, SHADOWS } from '../../constants/theme';
import { EXERCISE_CATALOG, MUSCLE_GROUPS } from '../../data/exerciseCatalog';

const CATEGORIES = [
  'Recommended',
  'All',
  'Chest',
  'Triceps',
  'Shoulders',
  'Back',
  'Biceps',
  'Forearms',
  'Legs',
  'Core',
  'Cardio',
  'Boxing',
];

export default function ExerciseSwapModal({
  visible,
  onClose,
  currentExercise,
  alternatives = [],
  onSwap,
}) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Recommended');

  // Reset filter when modal opens
  useEffect(() => {
    if (visible) {
      setSearch('');
      setSelectedCategory('Recommended');
    }
  }, [visible]);

  // Normalize alternatives passed in: items could be objects or string IDs
  const normalizedAlts = useMemo(() => {
    const list = (alternatives || []).map((item) => {
      if (typeof item === 'object' && item !== null && item.name) {
        return item;
      }
      return EXERCISE_CATALOG.find((e) => e.id === item || e.name === item);
    }).filter(Boolean);

    // If alternatives prop had 0 items, fallback to same muscle group or catalog
    if (list.length === 0) {
      return EXERCISE_CATALOG.slice(0, 10);
    }
    return list;
  }, [alternatives]);

  // Filtered exercises according to category + search query
  const displayList = useMemo(() => {
    let list = [];

    if (selectedCategory === 'Recommended') {
      list = normalizedAlts;
    } else if (selectedCategory === 'All') {
      list = EXERCISE_CATALOG;
    } else {
      list = EXERCISE_CATALOG.filter((e) => {
        if (!e.muscleGroup) return false;
        if (selectedCategory === 'Cardio') return e.muscleGroup.includes('Cardio');
        if (selectedCategory === 'Boxing') return e.muscleGroup.includes('Boxing');
        return e.muscleGroup.toLowerCase().includes(selectedCategory.toLowerCase());
      });
    }

    // Apply search filter if query entered
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((e) => {
        const nameMatch = e.name && e.name.toLowerCase().includes(q);
        const groupMatch = e.muscleGroup && e.muscleGroup.toLowerCase().includes(q);
        const equipMatch = Array.isArray(e.equipment)
          ? e.equipment.some((eq) => eq.toLowerCase().includes(q))
          : typeof e.equipment === 'string' && e.equipment.toLowerCase().includes(q);
        return nameMatch || groupMatch || equipMatch;
      });
    }

    // Exclude current exercise from substitutions so user doesn't pick identical
    const curName = (currentExercise?.name || '').trim().toLowerCase();
    return list.filter((e) => (e.name || '').trim().toLowerCase() !== curName);
  }, [selectedCategory, normalizedAlts, search, currentExercise]);

  const handleSelect = (alt) => {
    onSwap({
      name: alt.name,
      id: alt.id,
      muscleGroup: alt.muscleGroup,
      subMuscle: alt.subMuscle || null,
      tier: alt.tier || currentExercise?.tier || 'compound',
      restSec: alt.restSec || currentExercise?.restSec || 90,
      rir: alt.rir || currentExercise?.rir || '1-2 RIR',
      instructions: alt.instructions || '',
      sets: alt.defaultSets || currentExercise?.sets || 3,
      defaultSets: alt.defaultSets || currentExercise?.sets || 3,
      reps: alt.defaultReps || currentExercise?.reps || '10-12',
      defaultReps: alt.defaultReps || currentExercise?.reps || '10-12',
      duration: alt.duration || alt.defaultDuration || null,
    });
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <View style={styles.swapCard}>
          {/* Header */}
          <View style={styles.swapHeader}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <View style={styles.titleRow}>
                <Ionicons name="swap-horizontal" size={20} color={THEME.neon} style={{ marginRight: 6 }} />
                <Text style={styles.swapTitle}>Substitute Exercise</Text>
              </View>
              <Text style={styles.swapSub} numberOfLines={1}>
                Current: <Text style={{ color: THEME.text }}>{currentExercise?.name || 'Exercise'}</Text>
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={22} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Search bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={16} color={THEME.textSecondary} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by exercise or equipment..."
              placeholderTextColor={THEME.textMuted}
              value={search}
              onChangeText={setSearch}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={16} color={THEME.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Category Filter Pills */}
          <View style={styles.categoriesWrapper}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesScroll}
            >
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.catChip, isSelected && styles.catChipActive]}
                    onPress={() => setSelectedCategory(cat)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.catChipText, isSelected && styles.catChipTextActive]}>
                      {cat}
                      {cat === 'Recommended' && normalizedAlts.length > 0 ? ` (${normalizedAlts.length})` : ''}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Exercise List */}
          <ScrollView
            style={styles.swapScroll}
            contentContainerStyle={styles.swapScrollContent}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
          >
            {displayList.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="search-outline" size={40} color={THEME.textMuted} />
                <Text style={styles.emptyTitle}>No exercises found</Text>
                <Text style={styles.emptySub}>
                  {search ? `No matches for "${search}"` : 'No exercises found in this category'}
                </Text>
                <TouchableOpacity
                  style={styles.resetBtn}
                  onPress={() => { setSearch(''); setSelectedCategory('All'); }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.resetBtnText}>Browse All Exercises</Text>
                </TouchableOpacity>
              </View>
            ) : (
              displayList.map((alt, idx) => {
                const equipStr = Array.isArray(alt.equipment)
                  ? alt.equipment.map((eq) => eq.replace('_', ' ')).join(', ')
                  : (alt.equipment || 'All equipment');

                const targetMeta = alt.defaultSets
                  ? `${alt.defaultSets} sets × ${alt.defaultReps || '10-12'} reps`
                  : (alt.duration || null);

                return (
                  <TouchableOpacity
                    key={alt.id || alt.name || String(idx)}
                    style={styles.swapItem}
                    onPress={() => handleSelect(alt)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.swapItemLeft}>
                      <Text style={styles.swapItemName}>{alt.name}</Text>

                      <View style={styles.swapTags}>
                        {alt.muscleGroup && (
                          <View style={[styles.swapTag, styles.groupTag]}>
                            <Text style={[styles.swapTagText, { color: THEME.neon }]}>
                              {alt.muscleGroup}
                            </Text>
                          </View>
                        )}

                        <View style={styles.swapTag}>
                          <Text style={styles.swapTagText}>{equipStr}</Text>
                        </View>

                        {alt.tier && (
                          <View style={[styles.swapTag, styles.tierTag]}>
                            <Text style={[styles.swapTagText, { color: THEME.cyan }]}>
                              {alt.tier}
                            </Text>
                          </View>
                        )}
                      </View>

                      {targetMeta && (
                        <Text style={styles.swapMeta}>
                          <Ionicons name="fitness-outline" size={12} color={THEME.textSecondary} /> {targetMeta}
                        </Text>
                      )}

                      {(alt.cues?.[0] || alt.instructions) && (
                        <Text style={styles.swapCue} numberOfLines={2}>
                          • {alt.cues?.[0] || alt.instructions}
                        </Text>
                      )}
                    </View>

                    <View style={styles.swapBtn}>
                      <Ionicons name="swap-horizontal" size={18} color={THEME.background} />
                      <Text style={styles.swapBtnText}>Swap</Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  swapCard: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: THEME.panel,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: SPACING.md,
    maxHeight: '85%',
    ...SHADOWS.lg,
  },
  swapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    padding: 6,
    borderRadius: RADII.sm,
    backgroundColor: THEME.surface,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.sm,
    height: 38,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    color: THEME.text,
    fontSize: 13,
    paddingVertical: 0,
  },
  categoriesWrapper: {
    marginBottom: SPACING.sm,
  },
  categoriesScroll: {
    flexDirection: 'row',
    gap: 6,
    paddingVertical: 2,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.full,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  catChipActive: {
    backgroundColor: THEME.neon + '22',
    borderColor: THEME.neon,
  },
  catChipText: {
    color: THEME.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  catChipTextActive: {
    color: THEME.neon,
    fontWeight: '700',
  },
  swapScroll: {
    maxHeight: 400,
  },
  swapScrollContent: {
    paddingBottom: SPACING.sm,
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
    flexWrap: 'wrap',
    gap: 5,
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
  groupTag: {
    backgroundColor: THEME.neon + '12',
    borderColor: THEME.neon + '40',
  },
  tierTag: {
    backgroundColor: THEME.cyan + '14',
    borderColor: THEME.cyan + '40',
  },
  swapTagText: {
    color: THEME.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  swapMeta: {
    color: THEME.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 3,
  },
  swapCue: {
    color: THEME.textMuted,
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 15,
  },
  swapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.neon,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: RADII.sm,
    gap: 4,
  },
  swapBtnText: {
    color: THEME.background,
    fontSize: 12,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyTitle: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    marginTop: SPACING.sm,
    marginBottom: 2,
  },
  emptySub: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  resetBtn: {
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
  },
  resetBtnText: {
    color: THEME.neon,
    fontSize: 12,
    fontWeight: '700',
  },
});
