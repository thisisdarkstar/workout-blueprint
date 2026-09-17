import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING, RADII } from '../../constants/theme';
import { DAYS } from '../../data/workoutData';

export default function NotesHistoryModal({
  visible,
  onClose,
  notes = [],
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Workout Notes History</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={THEME.textSecondary} />
            </TouchableOpacity>
          </View>
          {notes.length === 0 ? (
            <Text style={styles.emptyText}>No workout notes logged yet.</Text>
          ) : (
            <FlatList
              data={notes}
              keyExtractor={(item, i) => String(i)}
              renderItem={({ item }) => (
                <View style={styles.noteCard}>
                  <View style={styles.noteHeader}>
                    <Text style={styles.noteWeekDay}>Week {item.week} • {DAYS[item.day]}</Text>
                    <Text style={styles.noteDate}>{new Date(item.timestamp).toLocaleDateString('en-IN')}</Text>
                  </View>
                  <Text style={styles.noteText}>{item.note}</Text>
                </View>
              )}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: THEME.panel,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SPACING.md,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold' },
  emptyText: { color: THEME.textSecondary, textAlign: 'center', fontSize: FONTS.sm, paddingVertical: SPACING.lg },
  noteCard: {
    backgroundColor: THEME.card,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  noteHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  noteWeekDay: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: '600' },
  noteDate: { color: THEME.textMuted, fontSize: FONTS.xs },
  noteText: { color: THEME.text, fontSize: FONTS.sm, lineHeight: 20 },
});
