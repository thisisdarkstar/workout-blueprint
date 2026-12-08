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
  const accentColor = routineInfo.isWarmUp ? THEME.orange : routineInfo.isCoolDown ? THEME.cyan : THEME.primary;

  return (
    <View style={styles.routineWrapper}>
      {/* Calm Routine Header */}
      <View style={styles.routineHeader}>
        <TouchableOpacity
          style={[styles.checkbox, isCompleted && styles.checkboxDone]}
          onPress={onToggle}
          activeOpacity={0.7}
        >
          <Animated.View style={{ transform: [{ scale: checkScale || 1 }] }}>
            <Ionicons name="checkmark" size={14} color={isCompleted ? '#08090d' : 'transparent'} />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.routineTitleArea}
          onPress={onToggleCollapse}
          activeOpacity={0.75}
        >
          <View style={styles.routineTitleRow}>
            <Text style={[styles.routineTag, { color: accentColor }]}>
              {routineInfo.isWarmUp ? 'WARM-UP' : routineInfo.isCoolDown ? 'COOL-DOWN' : 'ROUTINE'}
            </Text>
            {hasDuration && (
              <Text style={styles.routineDurationText}>· {exercise.duration}</Text>
            )}
          </View>

          <Text style={[styles.routineTitleText, isCompleted && styles.nameDone]} numberOfLines={1}>
            {routineInfo.title}
          </Text>

          <Text style={styles.routineCountSummary}>
            {checkedSubCount}/{routineInfo.subItems.length} completed
            {isCollapsed ? ' · Expand' : ''}
          </Text>
        </TouchableOpacity>

        <View style={styles.routineHeaderActions}>
          {hasDuration && onTimer && (
            <TouchableOpacity
              style={styles.ghostBtn}
              onPress={() => onTimer(exercise.duration)}
              activeOpacity={0.7}
            >
              <Ionicons name="timer-outline" size={17} color={accentColor} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.ghostBtn}
            onPress={onToggleCollapse}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isCollapsed ? 'chevron-down' : 'chevron-up'}
              size={18}
              color={THEME.textSecondary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Clean Minimal Sub-Items */}
      {!isCollapsed && (
        <View style={styles.subItemsList}>
          {routineInfo.subItems.map((item, sIdx) => {
            const isSubDone = isCompleted || !!subItemChecks[sIdx];
            return (
              <TouchableOpacity
                key={sIdx}
                style={[styles.subItemRow, isSubDone && styles.subItemRowDone]}
                onPress={() => onToggleSubItem(sIdx)}
                activeOpacity={0.75}
              >
                <View style={[styles.subItemCheckCircle, isSubDone && styles.subItemCheckCircleDone]}>
                  {isSubDone ? (
                    <Ionicons name="checkmark" size={11} color="#08090d" />
                  ) : (
                    <Text style={styles.subItemIndexNumber}>{sIdx + 1}</Text>
                  )}
                </View>

                <Text style={[styles.subItemName, isSubDone && styles.subItemNameDone]} numberOfLines={2}>
                  {item.name}
                </Text>

                <View style={styles.subItemRightWrap}>
                  {item.target && (
                    <Text style={[styles.subItemTargetText, { color: item.duration ? THEME.cyan : THEME.textSecondary }]}>
                      {item.target}
                    </Text>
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
                      <Ionicons name="play" size={12} color={THEME.cyan} />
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
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: THEME.borderLight,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.surfaceSubtle,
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
    gap: 5,
    marginBottom: 1,
  },
  routineTag: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  routineDurationText: {
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  routineTitleText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '700',
  },
  nameDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  routineCountSummary: {
    color: THEME.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  routineHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ghostBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subItemsList: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: THEME.borderSubtle,
    gap: 4,
  },
  subItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: RADII.sm,
    backgroundColor: THEME.surfaceSubtle,
  },
  subItemRowDone: {
    opacity: 0.6,
  },
  subItemCheckCircle: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: THEME.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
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
  subItemName: {
    flex: 1,
    color: THEME.text,
    fontSize: 12.5,
    fontWeight: '500',
    paddingRight: 8,
  },
  subItemNameDone: {
    color: THEME.textMuted,
    textDecorationLine: 'line-through',
  },
  subItemRightWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subItemTargetText: {
    fontSize: 11,
    fontWeight: '600',
  },
  subItemTimerBtn: {
    width: 26,
    height: 26,
    borderRadius: 7,
    backgroundColor: THEME.cyan + '14',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
