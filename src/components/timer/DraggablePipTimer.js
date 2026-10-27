import React, { useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, PanResponder, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { THEME, FONTS } from '../../constants/theme';

export default function DraggablePipTimer({
  running,
  ringColor,
  isHiit,
  hiitRound,
  hiitPhase,
  mm,
  ss,
  onOpen,
  onToggle,
  onClose,
}) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12) + 86;
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const dimRef = useRef({ width: windowWidth, height: windowHeight });
  dimRef.current = { width: windowWidth, height: windowHeight };

  const floatingPan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const floatingOffset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const id = floatingPan.addListener(val => {
      floatingOffset.current = val;
    });
    return () => floatingPan.removeListener(id);
  }, []);

  const floatingPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6;
      },
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
        return Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6;
      },
      onPanResponderGrant: () => {
        floatingPan.setOffset({
          x: floatingOffset.current.x,
          y: floatingOffset.current.y,
        });
        floatingPan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event(
        [null, { dx: floatingPan.x, dy: floatingPan.y }],
        { useNativeDriver: false }
      ),
      onPanResponderRelease: () => {
        floatingPan.flattenOffset();
        const maxMoveX = Math.max(0, dimRef.current.width - 120);
        const maxMoveY = dimRef.current.height * 0.75;
        const clampedX = Math.max(-10, Math.min(maxMoveX, floatingOffset.current.x));
        const clampedY = Math.max(-maxMoveY, Math.min(60, floatingOffset.current.y));

        if (clampedX !== floatingOffset.current.x || clampedY !== floatingOffset.current.y) {
          Animated.spring(floatingPan, {
            toValue: { x: clampedX, y: clampedY },
            friction: 7,
            tension: 50,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  return (
    <Animated.View
      style={[
        styles.floatingBar,
        {
          bottom: bottomOffset,
          transform: [
            { translateX: floatingPan.x },
            { translateY: floatingPan.y },
          ],
        },
      ]}
      {...floatingPanResponder.panHandlers}
    >
      <View style={styles.floatingGrip}>
        <Ionicons name="reorder-two" size={18} color={THEME.textMuted} />
      </View>

      <TouchableOpacity
        style={styles.floatingContent}
        onPress={onOpen}
        activeOpacity={0.8}
      >
        <View style={[styles.floatingDot, { backgroundColor: ringColor }]} />
        <View style={{ flex: 1 }}>
          <Text style={styles.floatingTitle} numberOfLines={1}>
            {isHiit ? `HIIT R${hiitRound} · ${hiitPhase.toUpperCase()}` : 'Workout Timer'}
          </Text>
          <Text style={[styles.floatingClock, { color: ringColor }]}>
            {mm}:{ss}
          </Text>
        </View>
        <Ionicons name="expand-outline" size={16} color={THEME.textSecondary} style={{ marginRight: 6 }} />
      </TouchableOpacity>

      <TouchableOpacity style={[styles.floatingActionBtn, { backgroundColor: ringColor }]} onPress={onToggle}>
        <Ionicons name={running ? 'pause' : 'play'} size={16} color={THEME.background} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.floatingCloseBtn} onPress={onClose}>
        <Ionicons name="close" size={18} color={THEME.textSecondary} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  floatingBar: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 80, // leaves room for SpeedDial FAB
    backgroundColor: THEME.panel,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: THEME.neon + '66',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    zIndex: 99,
  },
  floatingContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  floatingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  floatingTitle: {
    color: THEME.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  floatingClock: {
    fontSize: FONTS.sm,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  floatingActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  floatingCloseBtn: {
    padding: 4,
  },
  floatingGrip: {
    paddingRight: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
