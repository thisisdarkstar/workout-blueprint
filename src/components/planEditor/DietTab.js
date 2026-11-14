import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS, SPACING } from '../../constants/theme';

function deepCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export default function DietTab({ dietPlans, setDietPlans }) {
  const [dayType, setDayType] = useState('training');
  const plan = dietPlans[dayType] || { meals: [], targets: { calories: { min: 1800, max: 2200 }, protein: { min: 120, max: 150 }, water: { min: 3, max: 4 } } };

  function updateMealItemName(mealIdx, itemIdx, val) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      const current = next[dayType].meals[mealIdx].items[itemIdx];
      if (typeof current === 'object' && current !== null) {
        current.name = val;
      } else {
        next[dayType].meals[mealIdx].items[itemIdx] = val;
      }
      return next;
    });
  }

  function updateMealItemPortion(mealIdx, itemIdx, val) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      const current = next[dayType].meals[mealIdx].items[itemIdx];
      if (typeof current === 'object' && current !== null) {
        current.portion = val;
      } else {
        next[dayType].meals[mealIdx].items[itemIdx] = {
          name: current,
          portion: val,
          calories: 200,
          protein: 15,
        };
      }
      return next;
    });
  }

  function updateMealItemMacro(mealIdx, itemIdx, field, val) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      const current = next[dayType].meals[mealIdx].items[itemIdx];
      const num = parseInt(val) || 0;
      if (typeof current === 'object' && current !== null) {
        current[field] = num;
      } else {
        next[dayType].meals[mealIdx].items[itemIdx] = {
          name: current,
          portion: '1 serving',
          calories: field === 'calories' ? num : 200,
          protein: field === 'protein' ? num : 15,
        };
      }
      return next;
    });
  }

  function addMealItem(mealIdx) {
    setDietPlans(prev => {
      const next = deepCopy(prev);
      next[dayType].meals[mealIdx].items.push({
        name: 'New Meal Item',
        portion: '1 serving',
        calories: 200,
        protein: 15,
      });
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
      if (!next[dayType].targets[field]) next[dayType].targets[field] = {};
      next[dayType].targets[field][subfield] = isNaN(num) ? val : num;
      return next;
    });
  }

  return (
    <ScrollView style={styles.tabContent} contentContainerStyle={styles.tabInner} showsVerticalScrollIndicator={false}>
      {/* Day Type Toggle */}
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

      {/* Meals List */}
      {plan.meals && plan.meals.map((meal, mealIdx) => (
        <View key={meal.id || mealIdx} style={styles.mealCard}>
          <View style={styles.mealHeader}>
            <Text style={styles.mealIcon}>{meal.icon || '🍽️'}</Text>
            <TextInput
              style={[styles.textInput, styles.mealLabelInput]}
              value={meal.label || meal.name}
              onChangeText={val => updateMealLabel(mealIdx, val)}
              placeholder="Meal Title"
              placeholderTextColor={THEME.textMuted}
            />
          </View>

          {meal.items.map((item, itemIdx) => {
            const isObj = typeof item === 'object' && item !== null;
            const itemName = isObj ? item.name : item;
            const itemPortion = isObj ? item.portion || '' : '';
            const itemCals = isObj ? String(item.calories ?? '') : '';
            const itemProtein = isObj ? String(item.protein ?? '') : '';

            return (
              <View key={itemIdx} style={styles.itemBox}>
                <View style={styles.itemMainRow}>
                  <TextInput
                    style={[styles.textInput, { flex: 1 }]}
                    value={itemName}
                    onChangeText={val => updateMealItemName(mealIdx, itemIdx, val)}
                    placeholder="Item name"
                    placeholderTextColor={THEME.textMuted}
                  />
                  <TouchableOpacity
                    onPress={() => removeMealItem(mealIdx, itemIdx)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons name="close-circle" size={20} color={THEME.accent + '99'} />
                  </TouchableOpacity>
                </View>

                {/* Optional Portion and Macro row */}
                <View style={styles.itemMetaRow}>
                  <View style={{ flex: 2 }}>
                    <TextInput
                      style={[styles.textInput, styles.smallInput]}
                      value={itemPortion}
                      onChangeText={val => updateMealItemPortion(mealIdx, itemIdx, val)}
                      placeholder="Portion size (e.g. 100g)"
                      placeholderTextColor={THEME.textMuted}
                    />
                  </View>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <TextInput
                      style={[styles.textInput, styles.smallInput, { textAlign: 'center' }]}
                      value={itemCals}
                      onChangeText={val => updateMealItemMacro(mealIdx, itemIdx, 'calories', val)}
                      placeholder="kcal"
                      placeholderTextColor={THEME.textMuted}
                      keyboardType="numeric"
                    />
                    <Text style={styles.miniLabel}>cal</Text>
                  </View>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <TextInput
                      style={[styles.textInput, styles.smallInput, { textAlign: 'center' }]}
                      value={itemProtein}
                      onChangeText={val => updateMealItemMacro(mealIdx, itemIdx, 'protein', val)}
                      placeholder="prot"
                      placeholderTextColor={THEME.textMuted}
                      keyboardType="numeric"
                    />
                    <Text style={styles.miniLabel}>g</Text>
                  </View>
                </View>
              </View>
            );
          })}

          <TouchableOpacity style={styles.addItemBtn} onPress={() => addMealItem(mealIdx)}>
            <Ionicons name="add" size={14} color={THEME.neon} />
            <Text style={styles.addItemBtnText}>Add Item</Text>
          </TouchableOpacity>
        </View>
      ))}

      {/* Daily Targets */}
      <Text style={styles.sectionLabel}>DAILY TARGETS</Text>
      {plan.targets && (
        <View style={styles.targetsCard}>
          {plan.targets.calories && (
            <TargetRow
              label="Calories"
              min={plan.targets.calories.min}
              max={plan.targets.calories.max}
              unit="kcal"
              onChangeMin={v => updateTarget('calories', 'min', v)}
              onChangeMax={v => updateTarget('calories', 'max', v)}
            />
          )}
          {plan.targets.protein && (
            <TargetRow
              label="Protein"
              min={plan.targets.protein.min}
              max={plan.targets.protein.max}
              unit="g"
              onChangeMin={v => updateTarget('protein', 'min', v)}
              onChangeMax={v => updateTarget('protein', 'max', v)}
            />
          )}
          {plan.targets.carbs && (
            <TargetRow
              label="Carbs"
              min={plan.targets.carbs.min || Math.round(plan.targets.carbs.target || 184)}
              max={plan.targets.carbs.max || Math.round(plan.targets.carbs.target || 184)}
              unit="g"
              onChangeMin={v => updateTarget('carbs', 'min', v)}
              onChangeMax={v => updateTarget('carbs', 'max', v)}
            />
          )}
          {plan.targets.fiber && (
            <TargetRow
              label="Fiber"
              min={plan.targets.fiber.min || Math.round(plan.targets.fiber.target || 21)}
              max={plan.targets.fiber.max || Math.round(plan.targets.fiber.target || 21)}
              unit="g"
              onChangeMin={v => updateTarget('fiber', 'min', v)}
              onChangeMax={v => updateTarget('fiber', 'max', v)}
            />
          )}
          {plan.targets.water && (
            <TargetRow
              label="Water"
              min={plan.targets.water.min}
              max={plan.targets.water.max}
              unit="L"
              onChangeMin={v => updateTarget('water', 'min', v)}
              onChangeMax={v => updateTarget('water', 'max', v)}
            />
          )}
        </View>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function TargetRow({ label, min, max, unit, onChangeMin, onChangeMax }) {
  return (
    <View style={styles.targetRow}>
      <Text style={styles.targetLabel}>{label}</Text>
      <View style={styles.targetInputs}>
        <TextInput
          style={styles.targetInput}
          value={String(min ?? '')}
          onChangeText={onChangeMin}
          keyboardType="numeric"
        />
        <Text style={styles.targetSep}>–</Text>
        <TextInput
          style={styles.targetInput}
          value={String(max ?? '')}
          onChangeText={onChangeMax}
          keyboardType="numeric"
        />
        <Text style={styles.targetUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContent: { flex: 1 },
  tabInner: { padding: SPACING.md },
  typeToggle: {
    flexDirection: 'row', backgroundColor: THEME.panel, borderRadius: 8,
    borderWidth: 1, borderColor: THEME.border, overflow: 'hidden',
  },
  typeBtn: { paddingVertical: 10, paddingHorizontal: 14 },
  typeBtnActive: { backgroundColor: THEME.neon + '22' },
  typeBtnText: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: '600' },
  typeBtnTextActive: { color: THEME.neon },
  mealCard: {
    backgroundColor: THEME.card, borderRadius: 10, padding: 12,
    marginBottom: 12, borderWidth: 1, borderColor: THEME.border,
  },
  mealHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  mealIcon: { fontSize: 20 },
  mealLabelInput: { flex: 1, fontSize: FONTS.md, fontWeight: 'bold' },
  itemBox: {
    backgroundColor: THEME.panel, borderRadius: 8, padding: 8,
    marginBottom: 8, borderWidth: 1, borderColor: THEME.border + '88',
  },
  itemMainRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  itemMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  textInput: {
    backgroundColor: THEME.card, color: THEME.text, borderRadius: 8,
    padding: 8, fontSize: FONTS.sm, borderWidth: 1, borderColor: THEME.border,
  },
  smallInput: { padding: 6, fontSize: FONTS.xs },
  miniLabel: { color: THEME.textMuted, fontSize: 10 },
  addItemBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 6, marginTop: 4 },
  addItemBtnText: { color: THEME.neon, fontSize: FONTS.xs, fontWeight: '600' },
  sectionLabel: { color: THEME.textSecondary, fontSize: FONTS.xs, fontWeight: 'bold', letterSpacing: 0.5, marginBottom: 10, marginTop: 8 },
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
});
