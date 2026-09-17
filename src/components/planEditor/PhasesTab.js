import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput,
} from 'react-native';
import { THEME, FONTS, SPACING } from '../../constants/theme';

const PHASE_COLORS = [
  '#00ff88', '#ffaa00', '#ff3366', '#00ccff',
  '#ff6b35', '#a855f7', '#ec4899', '#14b8a6',
];

function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export default function PhasesTab({ phases, setPhases }) {
  function updatePhase(phaseKey, field, val) {
    setPhases(prev => {
      const next = deepCopy(prev);
      next[phaseKey][field] = val;
      return next;
    });
  }

  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabInner} showsVerticalScrollIndicator={false}>
      {Object.entries(phases || {}).map(([key, phase]) => (
        <View key={key} style={[styles.phaseCard, { borderLeftColor: phase?.color || '#00ff88' }]}>
          <View style={styles.twoCol}>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>Phase Name</Text>
              <TextInput
                style={styles.textInput}
                value={phase.name}
                onChangeText={v => updatePhase(key, 'name', v)}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.inputLabel}>Weeks</Text>
              <TextInput
                style={styles.textInput}
                value={phase.weeks}
                onChangeText={v => updatePhase(key, 'weeks', v)}
                placeholder="e.g. Weeks 1-4"
                placeholderTextColor={THEME.textMuted}
              />
            </View>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Focus</Text>
            <TextInput
              style={styles.textInput}
              value={phase.focus}
              onChangeText={v => updatePhase(key, 'focus', v)}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Color</Text>
            <View style={styles.colorRow}>
              {PHASE_COLORS.map(color => (
                <TouchableOpacity
                  key={color}
                  style={[styles.colorSwatch, { backgroundColor: color }, phase.color === color && styles.colorSwatchActive]}
                  onPress={() => updatePhase(key, 'color', color)}
                />
              ))}
            </View>
          </View>
        </View>
      ))}
      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabContent: { flex: 1 },
  tabInner: { padding: SPACING.md },
  phaseCard: {
    backgroundColor: THEME.card, borderRadius: 10, padding: 14,
    marginBottom: 12, borderWidth: 1, borderColor: THEME.border, borderLeftWidth: 4,
  },
  twoCol: { flexDirection: 'row', gap: 10 },
  inputGroup: { marginBottom: 10 },
  inputLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, marginBottom: 5, fontWeight: 'bold' },
  textInput: {
    backgroundColor: THEME.panel, color: THEME.text, borderRadius: 8,
    padding: 10, fontSize: FONTS.sm, borderWidth: 1, borderColor: THEME.border,
  },
  colorRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 4 },
  colorSwatch: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
  colorSwatchActive: { borderColor: THEME.text, borderWidth: 3 },
});
