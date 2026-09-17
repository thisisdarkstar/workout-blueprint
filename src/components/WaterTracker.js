import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';

function GlassItem({ filled, index, onPress }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  function handlePress() {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 1.2, duration: 90, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 100, useNativeDriver: true }),
    ]).start();
    onPress();
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[styles.glass, filled && styles.glassFilled]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <Ionicons
          name={filled ? 'water' : 'water-outline'}
          size={22}
          color={filled ? THEME.cyan : THEME.textMuted}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function WaterTracker({ visible: controlledVisible, onClose, hideFab = false }) {
  const { waterGlasses, waterTarget, updateWater } = useApp();
  const [internalVisible, setInternalVisible] = useState(false);

  const isControlled = controlledVisible !== undefined;
  const visible = isControlled ? controlledVisible : internalVisible;

  const handleClose = () => {
    if (isControlled) {
      onClose?.();
    } else {
      setInternalVisible(false);
    }
  };

  const pct = Math.min((waterGlasses / waterTarget) * 100, 100);
  const animWidth = useRef(new Animated.Value(pct)).current;

  useEffect(() => {
    Animated.timing(animWidth, { toValue: pct, duration: 350, useNativeDriver: false }).start();
  }, [pct]);

  return (
    <>
      {!hideFab && (
        <TouchableOpacity style={styles.fab} onPress={() => setInternalVisible(true)}>
          <Ionicons name="water-outline" size={22} color={THEME.background} />
          {waterGlasses > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{waterGlasses}</Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>💧 Water Intake</Text>
              <TouchableOpacity onPress={handleClose}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Progress */}
            <View style={styles.progressWrap}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>{waterGlasses} / {waterTarget} glasses</Text>
                <Text style={styles.litreLabel}>
                  {(waterGlasses * 0.25).toFixed(2)}L / {(waterTarget * 0.25).toFixed(1)}L
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: animWidth.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
                      backgroundColor: pct >= 100 ? THEME.neon : THEME.cyan,
                    },
                  ]}
                />
              </View>
              {pct >= 100 && (
                <Text style={styles.goalReached}>🎉 Goal reached! Great hydration today!</Text>
              )}
            </View>

            {/* Glass grid */}
            <View style={styles.glassGrid}>
              {Array.from({ length: waterTarget }, (_, i) => {
                const filled = i < waterGlasses;
                return (
                  <GlassItem
                    key={i}
                    index={i}
                    filled={filled}
                    onPress={() => {
                      Haptics.selectionAsync();
                      updateWater(filled ? i : i + 1);
                    }}
                  />
                );
              })}
            </View>

            {/* Hydration Container Quick Presets */}
            <View style={styles.presetContainerRow}>
              <TouchableOpacity
                style={[styles.containerPresetBtn, waterGlasses + 1 > waterTarget && styles.quickAddBtnDisabled]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateWater(Math.min(waterTarget, waterGlasses + 1));
                }}
                disabled={waterGlasses + 1 > waterTarget}
              >
                <Ionicons name="wine-outline" size={16} color={waterGlasses + 1 > waterTarget ? THEME.textMuted : THEME.cyan} />
                <Text style={[styles.containerPresetText, waterGlasses + 1 > waterTarget && { color: THEME.textMuted }]}>
                  +250ml Glass
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.containerPresetBtn, waterGlasses + 2 > waterTarget && styles.quickAddBtnDisabled]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  updateWater(Math.min(waterTarget, waterGlasses + 2));
                }}
                disabled={waterGlasses + 2 > waterTarget}
              >
                <Ionicons name="water" size={16} color={waterGlasses + 2 > waterTarget ? THEME.textMuted : THEME.neon} />
                <Text style={[styles.containerPresetText, { color: waterGlasses + 2 > waterTarget ? THEME.textMuted : THEME.neon }]}>
                  +500ml Bottle
                </Text>
              </TouchableOpacity>
            </View>

            {/* Quick add buttons */}
            <View style={styles.quickAddRow}>
              {[1, 2, 3, 4].map(n => (
                <TouchableOpacity
                  key={n}
                  style={[styles.quickAddBtn, waterGlasses + n > waterTarget && styles.quickAddBtnDisabled]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    updateWater(Math.min(waterTarget, waterGlasses + n));
                  }}
                  disabled={waterGlasses + n > waterTarget}
                >
                  <Text style={styles.quickAddText}>+{n}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Remove row */}
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => {
                Haptics.selectionAsync();
                updateWater(Math.max(0, waterGlasses - 1));
              }}
              disabled={waterGlasses === 0}
            >
              <Ionicons name="remove-circle-outline" size={16} color={THEME.textSecondary} />
              <Text style={styles.removeBtnText}>Remove 1 glass</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute', bottom: 80, right: 20, width: 52, height: 52,
    borderRadius: 26, backgroundColor: THEME.cyan + 'dd', alignItems: 'center', justifyContent: 'center',
    elevation: 6,
  },
  badge: {
    position: 'absolute', top: -4, right: -4, backgroundColor: THEME.neon,
    borderRadius: 10, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  badgeText: { color: THEME.background, fontSize: 10, fontWeight: 'bold' },
  overlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  sheet: { backgroundColor: THEME.panel, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: SPACING.lg, paddingBottom: 36 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  title: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  progressWrap: { marginBottom: SPACING.md },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 },
  progressLabel: { color: THEME.text, fontSize: FONTS.md, fontWeight: '600' },
  litreLabel: { color: THEME.cyan, fontSize: FONTS.xs, fontWeight: '600' },
  progressTrack: { height: 8, backgroundColor: THEME.card, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  goalReached: { color: THEME.neon, fontSize: FONTS.xs, marginTop: 6, fontWeight: '600' },
  glassGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.md },
  glass: {
    width: 44, height: 44, borderRadius: 8, backgroundColor: THEME.card,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: THEME.border,
  },
  presetContainerRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  containerPresetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: THEME.card,
    borderWidth: 1.5,
    borderColor: THEME.border,
  },
  containerPresetText: { color: THEME.text, fontSize: FONTS.xs, fontWeight: '700' },
  quickAddRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  quickAddBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10,
    backgroundColor: THEME.cyan, alignItems: 'center', justifyContent: 'center',
  },
  quickAddBtnDisabled: { backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border },
  quickAddText: { color: THEME.background, fontWeight: '700', fontSize: FONTS.sm },
  removeBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 10,
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border,
  },
  removeBtnText: { color: THEME.textSecondary, fontSize: FONTS.sm },
});
