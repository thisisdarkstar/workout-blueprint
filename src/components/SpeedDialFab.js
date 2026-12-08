import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Platform,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME, FONTS, SHADOWS } from '../constants/theme';

/**
 * SpeedDialFab
 * A single floating action button that toggles an expandable menu of actions.
 *
 * @param {Array} actions - Array of { id, icon, color, iconColor, label, onPress, badge, active }
 * @param {string} mainIcon - Name of icon when closed (default: 'add')
 * @param {string} mainColor - Background color of main FAB (default: THEME.neon)
 * @param {string} mainIconColor - Icon color (default: '#ffffff')
 * @param {boolean} hasActiveIndicator - Show active dot on main FAB when collapsed
 * @param {number} bottom - Bottom offset (default: 90 to hover above bottom navbar)
 * @param {number} right - Right offset (default: 20)
 */
const SUB_FAB_SIZE = 42;
const MAIN_FAB_SIZE = 46;
const ROW_MARGIN_BOTTOM = 12;
const ACTIONS_MARGIN_BOTTOM = 12;
const ROW_PITCH = SUB_FAB_SIZE + ROW_MARGIN_BOTTOM; // 58
// Center of bottom subFab to center of mainFab:
// (SUB_FAB_SIZE / 2) + ROW_MARGIN_BOTTOM + ACTIONS_MARGIN_BOTTOM + (MAIN_FAB_SIZE / 2) = 23 + 12 + 12 + 28 = 75
const BASE_DISTANCE_TO_MAIN_FAB =
  SUB_FAB_SIZE / 2 + ROW_MARGIN_BOTTOM + ACTIONS_MARGIN_BOTTOM + MAIN_FAB_SIZE / 2;

export default function SpeedDialFab({
  actions = [],
  mainIcon = 'add',
  mainColor = THEME.primary,
  mainIconColor = '#ffffff',
  hasActiveIndicator = false,
  bottom,
  right = 20,
}) {
  const insets = useSafeAreaInsets();
  // Floating bottom tab bar has height 64 and sits at bottom: Math.max(insets.bottom, 12).
  // Top edge of tab bar is Math.max(insets.bottom, 12) + 64.
  // Setting default bottom to Math.max(insets.bottom, 12) + 86 gives a comfortable 22px breathing room above the navbar.
  const effectiveBottom = bottom !== undefined
    ? bottom
    : Math.max(insets.bottom, 12) + 76;
  const [open, setOpen] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
      setOpen(false);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);
  const mainAnim = useRef(new Animated.Value(0)).current;
  const animsRef = useRef([]);
  const activeAnimRef = useRef(null);

  // Synchronize animsRef length with actions length
  if (animsRef.current.length !== actions.length) {
    if (animsRef.current.length < actions.length) {
      const diff = actions.length - animsRef.current.length;
      for (let i = 0; i < diff; i++) {
        animsRef.current.push(new Animated.Value(open ? 1 : 0));
      }
    } else {
      animsRef.current = animsRef.current.slice(0, actions.length);
    }
  }

  useEffect(() => {
    if (activeAnimRef.current) {
      activeAnimRef.current.stop();
    }

    if (open) {
      // Opening: buttons shoot upwards out of the main FAB in a staggered cascade
      // Top button (index 0) launches first to clear way and ascend to the top
      const openAnimations = animsRef.current.map((itemAnim) =>
        Animated.spring(itemAnim, {
          toValue: 1,
          friction: 6.5,
          tension: 70,
          useNativeDriver: true,
        })
      );

      const animGroup = Animated.parallel([
        Animated.spring(mainAnim, {
          toValue: 1,
          friction: 7,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.stagger(35, openAnimations),
      ]);

      activeAnimRef.current = animGroup;
      animGroup.start();
    } else {
      // Closing: buttons slide back down into the main FAB in reverse
      // Bottom button (closest to FAB) drops in first, upper ones follow
      const closeAnimations = [...animsRef.current].reverse().map((itemAnim) =>
        Animated.spring(itemAnim, {
          toValue: 0,
          friction: 8,
          tension: 85,
          useNativeDriver: true,
        })
      );

      const animGroup = Animated.parallel([
        Animated.spring(mainAnim, {
          toValue: 0,
          friction: 8,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.stagger(20, closeAnimations),
      ]);

      activeAnimRef.current = animGroup;
      animGroup.start();
    }

    return () => {
      if (activeAnimRef.current) {
        activeAnimRef.current.stop();
      }
    };
  }, [open]);

  function toggleMenu() {
    if (open) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setOpen(false);
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setOpen(true);
    }
  }

  function handleActionPress(action) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setOpen(false);
    if (action && typeof action.onPress === 'function') {
      action.onPress();
    }
  }

  const rotation = mainAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  const fabScale = mainAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.9, 1],
    extrapolate: 'clamp',
  });

  const backdropOpacity = mainAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  if (keyboardVisible) {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Backdrop to dismiss on outside tap */}
      <Animated.View
        pointerEvents={open ? 'auto' : 'none'}
        style={[
          StyleSheet.absoluteFill,
          styles.backdrop,
          { opacity: backdropOpacity },
        ]}
      >
        <TouchableWithoutFeedback onPress={toggleMenu}>
          <View style={StyleSheet.absoluteFill} />
        </TouchableWithoutFeedback>
      </Animated.View>

      {/* FAB and expanded options container */}
      <View
        style={[styles.container, { bottom: effectiveBottom, right }]}
        pointerEvents="box-none"
      >
        {/* Action items rendered in column flow */}
        <View
          style={styles.actionsContainer}
          pointerEvents={open ? 'box-none' : 'none'}
        >
          {actions.map((action, index) => {
            const itemAnim = animsRef.current[index] || mainAnim;
            const distance =
              BASE_DISTANCE_TO_MAIN_FAB + (actions.length - 1 - index) * ROW_PITCH;

            // Slide out to top: starts at distance (centered on main FAB) and moves up to 0.
            // On open, the spring momentum overshoots slightly upwards before settling.
            const itemTranslateY = itemAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [distance, 0],
              extrapolateLeft: 'clamp',
              extrapolateRight: 'extend',
            });

            // Opacity of the row: quickly fades in as it leaves the FAB, fades out when entering
            const rowOpacity = itemAnim.interpolate({
              inputRange: [0, 0.2, 1],
              outputRange: [0, 1, 1],
              extrapolate: 'clamp',
            });

            // SubFab scale: expands from 0 to 1 with spring pop
            const itemScale = itemAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 1],
              extrapolateLeft: 'clamp',
            });

            // Label chip: fades and slides out to the left as button reaches near its slot
            const labelOpacity = itemAnim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0, 0, 1],
              extrapolate: 'clamp',
            });

            const labelTranslateX = itemAnim.interpolate({
              inputRange: [0, 0.55, 1],
              outputRange: [16, 12, 0],
              extrapolate: 'clamp',
            });

            const labelScale = itemAnim.interpolate({
              inputRange: [0, 0.55, 1],
              outputRange: [0.6, 0.7, 1],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={action.id || index}
                style={[
                  styles.actionRow,
                  {
                    opacity: rowOpacity,
                    transform: [{ translateY: itemTranslateY }],
                  },
                ]}
              >
                {/* Label chip */}
                {action.label && (
                  <Animated.View
                    style={{
                      opacity: labelOpacity,
                      transform: [
                        { translateX: labelTranslateX },
                        { scale: labelScale },
                      ],
                    }}
                  >
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.labelChip}
                      onPress={() => handleActionPress(action)}
                    >
                      <Text style={styles.labelText}>{action.label}</Text>
                    </TouchableOpacity>
                  </Animated.View>
                )}

                {/* Sub-action FAB button */}
                <Animated.View style={{ transform: [{ scale: itemScale }] }}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    style={[
                      styles.subFab,
                      { backgroundColor: action.color || THEME.card },
                      action.active && styles.subFabActive,
                    ]}
                    onPress={() => handleActionPress(action)}
                  >
                    <Ionicons
                      name={action.icon}
                      size={20}
                      color={action.iconColor || THEME.background}
                    />

                    {/* Badge */}
                    {action.badge !== undefined && action.badge !== null && (
                      <View
                        style={[
                          styles.badge,
                          action.badgeColor && { backgroundColor: action.badgeColor },
                        ]}
                      >
                        <Text style={styles.badgeText}>{action.badge}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </Animated.View>
              </Animated.View>
            );
          })}
        </View>

        {/* Main Toggle FAB */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.mainFab,
            { borderColor: open ? THEME.borderLight : mainColor + '66' },
            open && styles.mainFabOpen,
          ]}
          onPress={toggleMenu}
        >
          <Animated.View
            style={{
              transform: [{ rotate: rotation }, { scale: fabScale }],
            }}
          >
            <Ionicons
              name={mainIcon}
              size={24}
              color={open ? THEME.text : mainColor}
            />
          </Animated.View>

          {/* Collapsed Active Indicator dot */}
          {!open && hasActiveIndicator && (
            <View style={styles.activeDot} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: '#00000077',
  },
  container: {
    position: 'absolute',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  actionsContainer: {
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 12,
  },
  labelChip: {
    backgroundColor: THEME.card,
    borderWidth: 1,
    borderColor: THEME.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  labelText: {
    color: THEME.text,
    fontSize: FONTS.sm,
    fontWeight: '600',
  },
  subFab: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 5,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  subFabActive: {
    borderWidth: 2,
    borderColor: THEME.text,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: THEME.neon,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: THEME.background,
  },
  badgeText: {
    color: THEME.background,
    fontSize: 9,
    fontWeight: '800',
  },
  mainFab: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: THEME.surface,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  mainFabOpen: {
    backgroundColor: THEME.card,
    borderColor: THEME.border,
  },
  activeDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: THEME.accent,
    borderWidth: 2,
    borderColor: THEME.background,
  },
});
