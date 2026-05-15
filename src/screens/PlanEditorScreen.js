import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { THEME, FONTS, SPACING } from '../constants/theme';
import {
  WORKOUT_PLANS as DEFAULT_WORKOUT_PLANS,
  DIET_PLANS as DEFAULT_DIET_PLANS,
  PHASES as DEFAULT_PHASES,
  DAY_TYPES,
} from '../data/workoutData';

const PHASE_COLORS = [
  '#00ff88', '#ffaa00', '#ff3366', '#00ccff',
  '#ff6b35', '#a855f7', '#ec4899', '#14b8a6',
];

function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export default function PlanEditorScreen({ navigation }) {
  const { customPlan, updateCustomPlan, resetCustomPlan, goal, updateGoal } = useApp();

  const [activeTab, setActiveTab] = useState(0);
  const [phases, setPhases] = useState(() => deepCopy(customPlan?.phases || DEFAULT_PHASES));
  const [workoutPlans, setWorkoutPlans] = useState(() => deepCopy(customPlan?.workoutPlans || DEFAULT_WORKOUT_PLANS));
  const [dietPlans, setDietPlans] = useState(() => deepCopy(customPlan?.dietPlans || DEFAULT_DIET_PLANS));
  const [goalText, setGoalText] = useState(goal || '');

  async function handleSave() {
    await updateCustomPlan({ phases, workoutPlans, dietPlans });
    await updateGoal(goalText);
    navigation.goBack();
  }

  function handleReset() {
    Alert.alert(
      'Reset to Default',
      'Remove all customizations and restore the original program?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset', style: 'destructive',
          onPress: async () => {
            await resetCustomPlan();
            navigation.goBack();
          },
        },
      ]
    );
  }

  const TABS = ['Exercises', 'Diet', 'Phases', 'Goals'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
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
        <ExercisesTab workoutPlans={workoutPlans} setWorkoutPlans={setWorkoutPlans} />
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
    </SafeAreaView>
  );
}

// ── Exercises Tab ──────────────────────────────────────────────────────────────

function ExercisesTab({ workoutPlans, setWorkoutPlans }) {
  const [selectedPhase, setSelectedPhase] = useState(1);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [expandedIdx, setExpandedIdx] = useState(null);

  const dayType = DAY_TYPES[selectedDayIdx].type;
  const exercises = workoutPlans[selectedPhase]?.[dayType]?.exercises || [];
  const workoutTitle = workoutPlans[selectedPhase]?.[dayType]?.title || '';

  function updateTitle(val) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      next[selectedPhase][dayType].title = val;
      return next;
    });
  }

  function updateExercise(idx, field, val) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      next[selectedPhase][dayType].exercises[idx][field] = val;
      return next;
    });
  }

  function toggleExerciseType(idx) {
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      const ex = next[selectedPhase][dayType].exercises[idx];
      if (ex.duration !== undefined) {
        delete ex.duration;
        ex.sets = 3;
        ex.reps = '10';
      } else {
        delete ex.sets;
        delete ex.reps;
        ex.duration = '30 sec';
      }
      return next;
    });
  }

  function addExercise() {
    const newIdx = exercises.length;
    setWorkoutPlans(prev => {
      const next = deepCopy(prev);
      next[selectedPhase][dayType].exercises.push({ name: 'New Exercise', sets: 3, reps: '10' });
      return next;
    });
    setExpandedIdx(newIdx);
  }

  function removeExercise(idx) {
    Alert.alert('Remove Exercise', 'Remove this exercise from the plan?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: () => {
          setWorkoutPlans(prev => {
            const next = deepCopy(prev);
            next[selectedPhase][dayType].exercises.splice(idx, 1);
            return next;
          });
          setExpandedIdx(null);
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabInner} showsVerticalScrollIndicator={false}>
      <View style={styles.selectorRow}>
        {[1, 2, 3, 4].map(p => (
          <TouchableOpacity
            key={p}
            style={[styles.pill, selectedPhase === p && styles.pillActive]}
            onPress={() => { setSelectedPhase(p); setExpandedIdx(null); }}
          >
            <Text style={[styles.pillText, selectedPhase === p && styles.pillTextActive]}>Phase {p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayTypeRow}>
        {DAY_TYPES.map((dt, i) => (
          <TouchableOpacity
            key={dt.type}
            style={[styles.dayPill, selectedDayIdx === i && styles.dayPillActive]}
            onPress={() => { setSelectedDayIdx(i); setExpandedIdx(null); }}
          >
            <Text style={styles.dayPillIcon}>{dt.icon}</Text>
            <Text style={[styles.dayPillText, selectedDayIdx === i && styles.dayPillTextActive]}>{dt.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Workout Title</Text>
        <TextInput
          style={styles.textInput}
          value={workoutTitle}
          onChangeText={updateTitle}
          placeholderTextColor={THEME.textMuted}
        />
      </View>

      <Text style={styles.sectionLabel}>{exercises.length} EXERCISES</Text>

      {exercises.map((ex, idx) => (
        <ExerciseCard
          key={idx}
          exercise={ex}
          idx={idx}
          expanded={expandedIdx === idx}
          onToggle={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
          onUpdate={(field, val) => updateExercise(idx, field, val)}
          onToggleType={() => toggleExerciseType(idx)}
          onRemove={() => removeExercise(idx)}
        />
      ))}

      <TouchableOpacity style={styles.addBtn} onPress={addExercise}>
        <Ionicons name="add-circle-outline" size={18} color={THEME.neon} />
        <Text style={styles.addBtnText}>Add Exercise</Text>
      </TouchableOpacity>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

function splitExName(name) {
  if (name.includes(' - ')) {
    const idx = name.indexOf(' - ');
    return { title: name.slice(0, idx), detail: name.slice(idx + 3) };
  }
  return { title: name, detail: '' };
}

function ExerciseCard({ exercise, idx, expanded, onToggle, onUpdate, onToggleType, onRemove }) {
  const isTimed = exercise.duration !== undefined;
  const summary = isTimed ? exercise.duration : `${exercise.sets} × ${exercise.reps}`;
  const { title: exTitle, detail: exDetail } = splitExName(exercise.name);

  return (
    <View style={styles.exCard}>
      <TouchableOpacity style={styles.exCardHeader} onPress={onToggle} activeOpacity={0.7}>
        <View style={styles.exCardInfo}>
          <Text style={styles.exNumber}>{idx + 1}</Text>
          <View style={styles.exCardText}>
            <Text style={styles.exName} numberOfLines={expanded ? 0 : 1}>{exercise.name}</Text>
            <Text style={styles.exSummary}>{summary}</Text>
          </View>
        </View>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={THEME.textSecondary} />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.exCardBody}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Exercise Name</Text>
            <TextInput
              style={styles.textInput}
              value={exTitle}
              onChangeText={val => onUpdate('name', val + (exDetail ? ' - ' + exDetail : ''))}
              placeholder="e.g. Push-ups"
              placeholderTextColor={THEME.textMuted}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Detail / Subtitle <Text style={styles.inputLabelOptional}>(optional)</Text></Text>
            <TextInput
              style={styles.textInput}
              value={exDetail}
              onChangeText={val => onUpdate('name', exTitle + (val ? ' - ' + val : ''))}
              placeholder="e.g. wide grip, slow tempo"
              placeholderTextColor={THEME.textMuted}
            />
          </View>

          <View style={styles.typeToggleRow}>
            <Text style={styles.inputLabel}>Type</Text>
            <View style={styles.typeToggle}>
              <TouchableOpacity
                style={[styles.typeBtn, !isTimed && styles.typeBtnActive]}
                onPress={() => isTimed && onToggleType()}
              >
                <Text style={[styles.typeBtnText, !isTimed && styles.typeBtnTextActive]}>Sets / Reps</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.typeBtn, isTimed && styles.typeBtnActive]}
                onPress={() => !isTimed && onToggleType()}
              >
                <Text style={[styles.typeBtnText, isTimed && styles.typeBtnTextActive]}>Timed</Text>
              </TouchableOpacity>
            </View>
          </View>

          {isTimed ? (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Duration</Text>
              <TextInput
                style={styles.textInput}
                value={exercise.duration}
                onChangeText={val => onUpdate('duration', val)}
                placeholder="e.g. 30 sec"
                placeholderTextColor={THEME.textMuted}
              />
            </View>
          ) : (
            <View style={styles.twoCol}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.inputLabel}>Sets</Text>
                <TextInput
                  style={styles.textInput}
                  value={String(exercise.sets ?? '')}
                  onChangeText={val => onUpdate('sets', parseInt(val) || 0)}
                  keyboardType="numeric"
                  placeholderTextColor={THEME.textMuted}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 2 }]}>
                <Text style={styles.inputLabel}>Reps</Text>
                <TextInput
                  style={styles.textInput}
                  value={String(exercise.reps ?? '')}
                  onChangeText={val => onUpdate('reps', val)}
                  placeholder="e.g. 8-12"
                  placeholderTextColor={THEME.textMuted}
                />
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.removeBtn} onPress={onRemove}>
            <Ionicons name="trash-outline" size={15} color={THEME.accent} />
            <Text style={styles.removeBtnText}>Remove Exercise</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ── Diet Tab ───────────────────────────────────────────────────────────────────

function DietTab({ dietPlans, setDietPlans }) {
  const [dayType, setDayType] = useState('training');
  const plan = dietPlans[dayType];

  function updateMealItem(mealIdx, itemIdx, val) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      next[dayType].meals[mealIdx].items[itemIdx] = val;
      return next;
    });
  }

  function addMealItem(mealIdx) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      next[dayType].meals[mealIdx].items.push('New Item');
      return next;
    });
  }

  function removeMealItem(mealIdx, itemIdx) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      next[dayType].meals[mealIdx].items.splice(itemIdx, 1);
      return next;
    });
  }

  function updateMealLabel(mealIdx, val) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      next[dayType].meals[mealIdx].label = val;
      return next;
    });
  }

  function updateTarget(field, subfield, val) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      const num = parseFloat(val);
      next[dayType].targets[field][subfield] = isNaN(num) ? val : num;
      return next;
    });
  }

  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabInner} showsVerticalScrollIndicator={false}>
      <View style={[styles.typeToggle, { marginBottom: SPACING.md }]}>
        <TouchableOpacity
          style={[styles.typeBtn, { flex: 1, alignItems: 'center' }, dayType === 'training' && styles.typeBtnActive]}
          onPress={() => setDayType('training')}
        >
          <Text style={[styles.typeBtnText, dayType === 'training' && styles.typeBtnTextActive]}>Training Day</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeBtn, { flex: 1, alignItems: 'center' }, dayType === 'rest' && styles.typeBtnActive]}
          onPress={() => setDayType('rest')}
        >
          <Text style={[styles.typeBtnText, dayType === 'rest' && styles.typeBtnTextActive]}>Rest Day</Text>
        </TouchableOpacity>
      </View>

      {plan.meals.map((meal, mealIdx) => (
        <View key={meal.id || mealIdx} style={styles.mealCard}>
          <View style={styles.mealHeader}>
            <Text style={styles.mealIcon}>{meal.icon}</Text>
            <TextInput
              style={[styles.textInput, styles.mealLabelInput]}
              value={meal.label}
              onChangeText={val => updateMealLabel(mealIdx, val)}
            />
          </View>
          {meal.items.map((item, itemIdx) => (
            <View key={itemIdx} style={styles.mealItemRow}>
              <TextInput
                style={[styles.textInput, styles.mealItemInput]}
                value={item}
                onChangeText={val => updateMealItem(mealIdx, itemIdx, val)}
              />
              <TouchableOpacity onPress={() => removeMealItem(mealIdx, itemIdx)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={20} color={THEME.accent + '88'} />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addItemBtn} onPress={() => addMealItem(mealIdx)}>
            <Ionicons name="add" size={14} color={THEME.neon} />
            <Text style={styles.addItemBtnText}>Add Item</Text>
          </TouchableOpacity>
        </View>
      ))}

      <Text style={styles.sectionLabel}>DAILY TARGETS</Text>
      <View style={styles.targetsCard}>
        <TargetRow label="Calories" min={plan.targets.calories.min} max={plan.targets.calories.max} unit="kcal"
          onChangeMin={v => updateTarget('calories', 'min', v)} onChangeMax={v => updateTarget('calories', 'max', v)} />
        <TargetRow label="Protein" min={plan.targets.protein.min} max={plan.targets.protein.max} unit="g"
          onChangeMin={v => updateTarget('protein', 'min', v)} onChangeMax={v => updateTarget('protein', 'max', v)} />
        <TargetRow label="Water" min={plan.targets.water.min} max={plan.targets.water.max} unit="L"
          onChangeMin={v => updateTarget('water', 'min', v)} onChangeMax={v => updateTarget('water', 'max', v)} />
        <TargetRow label="Sleep (min)" min={plan.targets.sleep.min} unit="hrs" singleValue
          onChangeMin={v => updateTarget('sleep', 'min', v)} />
        <TargetRow label="Steps" min={plan.targets.steps.min} max={plan.targets.steps.max} unit="k" last
          onChangeMin={v => updateTarget('steps', 'min', v)} onChangeMax={v => updateTarget('steps', 'max', v)} />
      </View>

      <View style={{ height: 60 }} />
    </ScrollView>
  );
}

function TargetRow({ label, min, max, unit, onChangeMin, onChangeMax, singleValue, last }) {
  return (
    <View style={[styles.targetRow, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.targetLabel}>{label}</Text>
      <View style={styles.targetInputs}>
        <TextInput
          style={styles.targetInput}
          value={String(min ?? '')}
          onChangeText={onChangeMin}
          keyboardType="numeric"
          placeholderTextColor={THEME.textMuted}
        />
        {!singleValue && (
          <>
            <Text style={styles.targetSep}>–</Text>
            <TextInput
              style={styles.targetInput}
              value={String(max ?? '')}
              onChangeText={onChangeMax}
              keyboardType="numeric"
              placeholderTextColor={THEME.textMuted}
            />
          </>
        )}
        <Text style={styles.targetUnit}>{unit}</Text>
      </View>
    </View>
  );
}

// ── Phases Tab ─────────────────────────────────────────────────────────────────

function PhasesTab({ phases, setPhases }) {
  function updatePhase(phaseKey, field, val) {
    setPhases(prev => {
      const next = deepCopy(prev);
      next[phaseKey][field] = val;
      return next;
    });
  }

  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabInner} showsVerticalScrollIndicator={false}>
      {Object.entries(phases).map(([key, phase]) => (
        <View key={key} style={[styles.phaseCard, { borderLeftColor: phase.color }]}>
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

// ── Goals Tab ──────────────────────────────────────────────────────────────────

function GoalsTab({ goal, setGoal }) {
  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabInner} showsVerticalScrollIndicator={false}>
      <Text style={styles.goalsHint}>
        Set your personal goal for this program. This appears on your profile and helps keep you motivated.
      </Text>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Your Goal</Text>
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

// ── Styles ─────────────────────────────────────────────────────────────────────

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

  tabContent: { flex: 1 },
  tabInner: { padding: SPACING.md },

  selectorRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  pill: {
    flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center',
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border,
  },
  pillActive: { backgroundColor: THEME.neon + '18', borderColor: THEME.neon },
  pillText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  pillTextActive: { color: THEME.neon },

  dayTypeRow: { marginBottom: 14 },
  dayPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20, marginRight: 8,
    backgroundColor: THEME.card, borderWidth: 1, borderColor: THEME.border,
  },
  dayPillActive: { borderColor: THEME.cyan, backgroundColor: THEME.cyan + '18' },
  dayPillIcon: { fontSize: 12 },
  dayPillText: { color: THEME.textSecondary, fontSize: FONTS.xs },
  dayPillTextActive: { color: THEME.cyan },

  sectionLabel: {
    color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '700',
    letterSpacing: 1, marginBottom: 8, marginTop: 4,
  },

  inputGroup: { marginBottom: 12 },
  inputLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, marginBottom: 5 },
  inputLabelOptional: { color: THEME.textMuted, fontStyle: 'italic' },
  textInput: {
    backgroundColor: THEME.card, color: THEME.text, borderRadius: 8,
    padding: 10, fontSize: FONTS.sm, borderWidth: 1, borderColor: THEME.border,
  },
  textInputMulti: { minHeight: 60, textAlignVertical: 'top' },
  twoCol: { flexDirection: 'row', gap: 10 },

  typeToggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  typeToggle: {
    flexDirection: 'row', backgroundColor: THEME.card, borderRadius: 8,
    borderWidth: 1, borderColor: THEME.border, overflow: 'hidden',
  },
  typeBtn: { paddingVertical: 9, paddingHorizontal: 14 },
  typeBtnActive: { backgroundColor: THEME.neon + '22' },
  typeBtnText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  typeBtnTextActive: { color: THEME.neon },

  exCard: {
    backgroundColor: THEME.card, borderRadius: 10, marginBottom: 8,
    borderWidth: 1, borderColor: THEME.border, overflow: 'hidden',
  },
  exCardHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12,
  },
  exCardInfo: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, marginRight: 8 },
  exNumber: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: THEME.panel,
    color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: 'bold',
    textAlign: 'center', lineHeight: 24,
  },
  exCardText: { flex: 1 },
  exName: { color: THEME.text, fontSize: FONTS.sm, fontWeight: '500' },
  exSummary: { color: THEME.textSecondary, fontSize: FONTS.xs, marginTop: 2 },
  exCardBody: { padding: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: THEME.border },

  removeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginTop: 4,
    backgroundColor: THEME.accent + '14', borderWidth: 1, borderColor: THEME.accent + '44',
    alignSelf: 'flex-end',
  },
  removeBtnText: { color: THEME.accent, fontSize: FONTS.xs, fontWeight: '600' },

  addBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: THEME.card, borderRadius: 10, padding: 14,
    borderWidth: 1, borderColor: THEME.neon + '44', borderStyle: 'dashed',
    justifyContent: 'center', marginTop: 4,
  },
  addBtnText: { color: THEME.neon, fontSize: FONTS.sm, fontWeight: '600' },

  mealCard: {
    backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    marginBottom: 12, borderWidth: 1, borderColor: THEME.border,
  },
  mealHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  mealIcon: { fontSize: 20 },
  mealLabelInput: { flex: 1, fontSize: FONTS.md, fontWeight: 'bold' },
  mealItemRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  mealItemInput: { flex: 1 },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, marginTop: 2 },
  addItemBtnText: { color: THEME.neon, fontSize: FONTS.xs },

  targetsCard: {
    backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: THEME.border,
  },
  targetRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: THEME.border,
  },
  targetLabel: { color: THEME.text, fontSize: FONTS.sm, flex: 1 },
  targetInputs: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  targetInput: {
    backgroundColor: THEME.panel, color: THEME.text, borderRadius: 6,
    padding: 6, fontSize: FONTS.sm, width: 58, textAlign: 'center',
    borderWidth: 1, borderColor: THEME.border,
  },
  targetSep: { color: THEME.textSecondary, fontSize: FONTS.sm },
  targetUnit: { color: THEME.textSecondary, fontSize: FONTS.xs, width: 36 },

  phaseCard: {
    backgroundColor: THEME.card, borderRadius: 10, padding: 14,
    marginBottom: 12, borderWidth: 1, borderColor: THEME.border, borderLeftWidth: 4,
  },
  colorRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  colorSwatch: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
  colorSwatchActive: { borderColor: THEME.text, borderWidth: 3 },

  goalsHint: { color: THEME.textSecondary, fontSize: FONTS.sm, lineHeight: 20, marginBottom: 16 },
  goalInput: { minHeight: 100, textAlignVertical: 'top', fontSize: FONTS.md, lineHeight: 22 },
});
