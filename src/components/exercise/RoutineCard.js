import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, RADII } from '../../constants/theme';

export default function RoutineCard({
  routineInfo,
  exercise,
  isCompleted,
  onToggle,
  onTimer,
  onNote,
  hasNote,
  subItemChecks = {},
  onToggleSubItem,
  isCollapsed,
  onToggleCollapse,
  checkScale,
}) {
  const hasDuration = !!exercise.duration;
  const checkedSubCount = Object.values(subItemChecks).filter(Boolean).length;

  return (
    <View style={styles.routineWrapper}>
      {/* Routine Header */}
      <View style={styles.routineHeader}>
        <TouchableOpacity
          style={[styles.checkbox, isCompleted && styles.checkboxDone]}
          onPress={onToggle}
          activeOpacity={0.7}
        >
          <Animated.View style={{ transform: [{ scale: checkScale || 1 }] }}>
            <Ionicons name="checkmark" size={16} color={THEME.background} />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.routineTitleArea}
          onPress={onToggleCollapse}
          activeOpacity={0.75}
        >
          <View style={styles.routineTitleRow}>
            <View style={[
              styles.routineBadge,
              routineInfo.isWarmUp && styles.routineBadgeWarm,
              routineInfo.isCoolDown && styles.routineBadgeCool,
            ]}>
              <Ionicons
                name={routineInfo.isWarmUp ? 'flame' : routineInfo.isCoolDown ? 'snow' : 'fitness'}
                size={11}
                color={routineInfo.isWarmUp ? THEME.orange : routineInfo.isCoolDown ? THEME.cyan : THEME.neon}
              />
              <Text style={[
                styles.routineBadgeText,
                { color: routineInfo.isWarmUp ? THEME.orange : routineInfo.isCoolDown ? THEME.cyan : THEME.neon }
              ]}>
                {routineInfo.isWarmUp ? 'WARM-UP' : routineInfo.isCoolDown ? 'COOL-DOWN' : 'ROUTINE'}
              </Text>
            </View>
            <Text style={[styles.routineTitleText, isCompleted && styles.nameDone]} numberOfLines={1}>
              {routineInfo.title}
            </Text>
          </View>

          <View style={styles.routineMetaRow}>
            <Text style={[styles.routineCountSummary, isCompleted && { color: THEME.neon }]}>
              {checkedSubCount}/{routineInfo.subItems.length} {routineInfo.isCoolDown ? 'stretches' : 'movements'}
            </Text>
            {hasDuration && (
              <View style={styles.routineDurationPill}>
                <Ionicons name="time-outline" size={10} color={THEME.cyan} />
                <Text style={styles.routineDurationPillText}>{exercise.duration}</Text>
              </View>
            )}
            {isCollapsed && (
              <Text style={styles.routineTapToExpand}>· Tap to expand</Text>
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.routineHeaderActions}>
          {hasDuration && onTimer && (
            <TouchableOpacity
              style={styles.routineActionBtn}
              onPress={() => onTimer(exercise.duration)}
              activeOpacity={0.7}
            >
              <Ionicons name="timer-outline" size={16} color={THEME.cyan} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.routineActionBtn, hasNote && styles.actionBtnActive]}
            onPress={onNote}
            activeOpacity={0.7}
          >
            <Ionicons
              name={hasNote ? 'pencil' : 'pencil-outline'}
              size={16}
              color={hasNote ? THEME.orange : THEME.textSecondary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.routineCollapseBtn}
            onPress={onToggleCollapse}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isCollapsed ? 'chevron-down' : 'chevron-up'}
              size={18}
              color={THEME.neon}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Sub-Items List */}
      {!isCollapsed && (
        <View style={styles.subItemsList}>
          {routineInfo.subItems.map((item, sIdx) => {
            const isSubDone = isCompleted || !!subItemChecks[sIdx];
            return (
              <TouchableOpacity
                key={sIdx}
                style={[
                  styles.subItemRow,
                  isSubDone && styles.subItemRowDone,
                ]}
                onPress={() => onToggleSubItem(sIdx)}
                activeOpacity={0.7}
              >
                <View style={[styles.subItemCheckCircle, isSubDone && styles.subItemCheckCircleDone]}>
                  {isSubDone ? (
                    <Ionicons name="checkmark" size={11} color={THEME.background} />
                  ) : (
                    <Text style={styles.subItemIndexNumber}>{sIdx + 1}</Text>
                  )}
                </View>

                <View style={styles.subItemTextWrap}>
                  <Text style={[styles.subItemName, isSubDone && styles.subItemNameDone]} numberOfLines={2}>
                    {item.name}
                  </Text>
                </View>

                <View style={styles.subItemRightWrap}>
                  {item.target && (
                    <View style={[
                      styles.subItemTargetPill,
                      item.duration ? styles.subItemTargetPillTimed : styles.subItemTargetPillReps,
                    ]}>
                      <Text style={[
                        styles.subItemTargetPillText,
                        { color: item.duration ? THEME.cyan : THEME.orange },
                      ]}>
                        {item.target}
                      </Text>
                    </View>
                  )}

                  {item.duration && onTimer && (
                    <TouchableOpacity
                      style={styles.subItemTimerBtn}
                      onPress={() => {
                        Haptics.selectionAsync();
                        onTimer(item.duration);
                      }}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="stopwatch-outline" size={17} color={THEME.cyan} />
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  routineWrapper: {
    width: '100%',
  },
  routineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: RADII.sm,
    borderWidth: 2,
    borderColor: THEME.textMuted,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: THEME.emerald,
    borderColor: THEME.emerald,
  },
  routineTitleArea: {
    flex: 1,
    paddingRight: 6,
  },
  routineTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  routineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: THEME.neon + '14',
    borderWidth: 1,
    borderColor: THEME.neon + '33',
  },
  routineBadgeWarm: {
    backgroundColor: THEME.orange + '14',
    borderColor: THEME.orange + '33',
  },
  routineBadgeCool: {
    backgroundColor: THEME.cyan + '14',
    borderColor: THEME.cyan + '33',
  },
  routineBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  routineTitleText: {
    color: THEME.text,
    fontSize: FONTS.md,
    fontWeight: '700',
    flexShrink: 1,
  },
  nameDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  routineMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  routineCountSummary: {
    color: THEME.textSecondary,
    fontSize: FONTS.xs,
    fontWeight: '600',
  },
  routineDurationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
    backgroundColor: THEME.cyan + '10',
    borderWidth: 1,
    borderColor: THEME.cyan + '22',
  },
  routineDurationPillText: {
    color: THEME.cyan,
    fontSize: 10,
    fontWeight: '700',
  },
  routineTapToExpand: {
    color: THEME.neon,
    fontSize: 11,
    fontWeight: '600',
  },
  routineHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginLeft: 4,
  },
  routineActionBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: THEME.panel,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  actionBtnActive: {
    borderColor: THEME.orange,
    backgroundColor: THEME.orange + '14',
  },
  routineCollapseBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: THEME.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.neon + '33',
  },
  subItemsList: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: THEME.borderSubtle,
    gap: 5,
  },
  subItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: RADII.sm,
    backgroundColor: THEME.surfaceSubtle,
    borderWidth: 1,
    borderColor: THEME.borderSubtle,
  },
  subItemRowDone: {
    backgroundColor: THEME.emerald + '0c',
    borderColor: THEME.emerald + '26',
  },
  subItemCheckCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: THEME.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: THEME.panel,
  },
  subItemCheckCircleDone: {
    backgroundColor: THEME.emerald,
    borderColor: THEME.emerald,
  },
  subItemIndexNumber: {
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '700',
  },
  subItemTextWrap: {
    flex: 1,
    paddingRight: 6,
  },
  subItemName: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '600',
    lineHeight: 18,
  },
  subItemNameDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  subItemRightWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subItemTargetPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  subItemTargetPillReps: {
    backgroundColor: THEME.orange + '14',
    borderColor: THEME.orange + '33',
  },
  subItemTargetPillTimed: {
    backgroundColor: THEME.cyan + '14',
    borderColor: THEME.cyan + '33',
  },
  subItemTargetPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  subItemTimerBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: THEME.panel,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: THEME.cyan + '55',
  },
});
