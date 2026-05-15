import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';

export default function WaterTracker() {
  const { waterGlasses, waterTarget, updateWater } = useApp();
  const [visible, setVisible] = useState(false);

  const pct = Math.min((waterGlasses / waterTarget) * 100, 100);

  return (
    <>
      <TouchableOpacity style={styles.fab} onPress={() => setVisible(true)}>
        <Ionicons name="water-outline" size={22} color={THEME.background} />
        {waterGlasses > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{waterGlasses}</Text>
          </View>
        )}
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            <View style={styles.header}>
              <Text style={styles.title}>💧 Water Intake</Text>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Ionicons name="close" size={24} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Progress */}
            <View style={styles.progressWrap}>
              <Text style={styles.progressLabel}>{waterGlasses} / {waterTarget} glasses</Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${pct}%` }]} />
              </View>
              <Text style={styles.progressPct}>{Math.round(pct)}%</Text>
            </View>

            {/* Glass grid */}
            <View style={styles.glassGrid}>
              {Array.from({ length: waterTarget }, (_, i) => {
                const filled = i < waterGlasses;
                return (
                  <TouchableOpacity
                    key={i}
                    style={[styles.glass, filled && styles.glassFilled]}
                    onPress={() => updateWater(filled ? i : i + 1)}
                  >
                    <Ionicons
                      name={filled ? 'water' : 'water-outline'}
                      size={22}
                      color={filled ? THEME.cyan : THEME.textMuted}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Quick buttons */}
            <View style={styles.quickRow}>
              <TouchableOpacity
                style={styles.quickBtn}
                onPress={() => updateWater(Math.max(0, waterGlasses - 1))}
              >
                <Ionicons name="remove-circle-outline" size={18} color={THEME.textSecondary} />
                <Text style={styles.quickBtnText}>Remove 1</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.quickBtn, styles.quickBtnAdd]}
                onPress={() => updateWater(Math.min(waterTarget, waterGlasses + 1))}
              >
                <Ionicons name="add-circle-outline" size={18} color={THEME.background} />
                <Text style={[styles.quickBtnText, { color: THEME.background }]}>Add 1</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.hint}>Target: {waterTarget} glasses (~{(waterTarget * 0.25).toFixed(1)}L)</Text>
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
  progressLabel: { color: THEME.text, fontSize: FONTS.md, fontWeight: '600', marginBottom: 6 },
  progressTrack: { height: 8, backgroundColor: THEME.card, borderRadius: 4 },
  progressFill: { height: '100%', backgroundColor: THEME.cyan, borderRadius: 4 },
  progressPct: { color: THEME.cyan, fontSize: FONTS.xs, marginTop: 4, textAlign: 'right' },
  glassGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.md },
  glass: {
    width: 44, height: 44, borderRadius: 8, backgroundColor: THEME.card,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: THEME.border,
  },
  glassFilled: { backgroundColor: THEME.cyan + '22', borderColor: THEME.cyan + '66' },
  quickRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.sm },
  quickBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: THEME.border, backgroundColor: THEME.card,
  },
  quickBtnAdd: { backgroundColor: THEME.cyan, borderColor: THEME.cyan },
  quickBtnText: { color: THEME.textSecondary, fontWeight: '600' },
  hint: { color: THEME.textMuted, fontSize: FONTS.xs, textAlign: 'center' },
});
