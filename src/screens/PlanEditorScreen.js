import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import {
  WORKOUT_PLANS as DEFAULT_WORKOUT_PLANS,
  DIET_PLANS as DEFAULT_DIET_PLANS,
  PHASES as DEFAULT_PHASES,
} from '../data/workoutData';

import ExercisesTab from '../components/planEditor/ExercisesTab';
import DietTab from '../components/planEditor/DietTab';
import PhasesTab from '../components/planEditor/PhasesTab';
import GoalsTab from '../components/planEditor/GoalsTab';

import ConfirmModal from '../components/ConfirmModal';

function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export default function PlanEditorScreen({ navigation }) {
  const { customPlan, updateCustomPlan, resetCustomPlan, goal, updateGoal } = useApp();

  const [activeTab, setActiveTab] = useState(0);
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [phases, setPhases] = useState(() => deepCopy(customPlan?.phases || DEFAULT_PHASES));
  const [workoutPlans, setWorkoutPlans] = useState(() => deepCopy(customPlan?.workoutPlans || DEFAULT_WORKOUT_PLANS));
  const [dietPlans, setDietPlans] = useState(() => deepCopy(customPlan?.dietPlans || DEFAULT_DIET_PLANS));
  const [weeklySchedule, setWeeklySchedule] = useState(() => deepCopy(customPlan?.weeklySchedule || null));
  const [goalText, setGoalText] = useState(goal || '');

  async function handleSave() {
    // Preserve custom targets, profile, and timestamps by spreading ...customPlan
    await updateCustomPlan({
      ...customPlan,
      phases,
      workoutPlans,
      dietPlans,
      ...(weeklySchedule ? { weeklySchedule } : {}),
    });
    await updateGoal(goalText);
    navigation.goBack();
  }

  function handleReset() {
    setResetModalVisible(true);
  }

  const TABS = ['Exercises', 'Diet', 'Phases', 'Goals'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="arrow-back" size={22} color={THEME.text} />
        </TouchableOpacity>
        <Text style={styles.title}>Edit Plan</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.tabBar}>
        {TABS.map((tab, i) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === i && styles.tabActive]}
            onPress={() => setActiveTab(i)}
          >
            <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{tab}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 0 && (
        <ExercisesTab
          workoutPlans={workoutPlans}
          setWorkoutPlans={setWorkoutPlans}
          weeklySchedule={weeklySchedule}
          setWeeklySchedule={setWeeklySchedule}
        />
      )}
      {activeTab === 1 && (
        <DietTab dietPlans={dietPlans} setDietPlans={setDietPlans} />
      )}
      {activeTab === 2 && (
        <PhasesTab phases={phases} setPhases={setPhases} />
      )}
      {activeTab === 3 && (
        <GoalsTab goal={goalText} setGoal={setGoalText} />
      )}

      {/* Styled Reset Confirmation Dialog */}
      <ConfirmModal
        visible={resetModalVisible}
        onClose={() => setResetModalVisible(false)}
        onConfirm={async () => {
          await resetCustomPlan();
          setResetModalVisible(false);
          navigation.goBack();
        }}
        title="Reset to Default Plan?"
        subtitle="Remove all customizations and restore the original 16-week program structure?"
        icon="refresh-circle"
        iconColor={THEME.orange}
        items={[
          'Custom exercises, sets, and rep schemes',
          'Custom meal items, portions, and calories',
          'Customized phase names and focus descriptions',
        ]}
        confirmText="Restore Defaults"
        confirmIcon="refresh"
        confirmColor={THEME.orange}
        cancelText="Keep Custom Plan"
        isDestructive={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.background },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: THEME.border, backgroundColor: THEME.panel,
  },
  backBtn: { padding: 4, marginRight: 8 },
  title: { color: THEME.text, fontSize: FONTS.lg, fontWeight: 'bold', flex: 1 },
  headerActions: { flexDirection: 'row', gap: 8 },
  resetBtn: {
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8,
    borderWidth: 1, borderColor: THEME.accent + '66',
  },
  resetBtnText: { color: THEME.accent, fontSize: FONTS.sm, fontWeight: '600' },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 8, backgroundColor: THEME.neon },
  saveBtnText: { color: THEME.background, fontSize: FONTS.sm, fontWeight: 'bold' },

  tabBar: {
    flexDirection: 'row', backgroundColor: THEME.panel,
    borderBottomWidth: 1, borderBottomColor: THEME.border,
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: THEME.neon },
  tabText: { color: THEME.textSecondary, fontSize: FONTS.sm },
  tabTextActive: { color: THEME.neon, fontWeight: '600' },
});
