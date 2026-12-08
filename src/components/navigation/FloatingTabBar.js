import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { THEME } from '../../constants/theme';

const TAB_CONFIG = {
  Workout: {
    label: 'Train',
    activeIcon: 'barbell',
    inactiveIcon: 'barbell-outline',
  },
  Diet: {
    label: 'Nutrition',
    activeIcon: 'nutrition',
    inactiveIcon: 'nutrition-outline',
  },
  Stats: {
    label: 'Progress',
    activeIcon: 'stats-chart',
    inactiveIcon: 'stats-chart-outline',
  },
  Settings: {
    label: 'Program',
    activeIcon: 'options',
    inactiveIcon: 'options-outline',
  },
};

function TabItem({ route, isFocused, onPress, onLongPress }) {
  const config = TAB_CONFIG[route.name] || {
    label: route.name,
    activeIcon: 'apps',
    inactiveIcon: 'apps-outline',
  };

  const scaleAnim = useRef(new Animated.Value(isFocused ? 1 : 0.96)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isFocused ? 1 : 0.96,
      friction: 8,
      tension: 120,
      useNativeDriver: true,
    }).start();
  }, [isFocused]);

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={config.label}
      testID={`tab-${route.name.toLowerCase()}`}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.75}
      style={styles.tabButton}
    >
      <Animated.View
        style={[
          styles.pillContainer,
          isFocused && styles.pillActive,
          { transform: [{ scale: scaleAnim }] },
        ]}
      >
        <Ionicons
          name={isFocused ? config.activeIcon : config.inactiveIcon}
          size={19}
          color={isFocused ? THEME.primary : THEME.tabBarInactive}
        />
        <Text
          style={[
            styles.tabLabel,
            { color: isFocused ? THEME.text : THEME.tabBarInactive },
            isFocused && styles.tabLabelActive,
          ]}
          numberOfLines={1}
        >
          {config.label}
        </Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function FloatingTabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const bottomMargin = Math.max(insets.bottom, 12);

  const currentRoute = state.routes[state.index];
  const { options } = descriptors[currentRoute.key];
  if (options?.tabBarStyle?.display === 'none') {
    return null;
  }

  return (
    <View
      style={[styles.floatingContainer, { bottom: bottomMargin }]}
      pointerEvents="box-none"
    >
      <View style={styles.floatingBar}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              Haptics.selectionAsync().catch(() => {});
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TabItem
              key={route.key}
              route={route}
              isFocused={isFocused}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    left: 18,
    right: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingBar: {
    width: '100%',
    maxWidth: 460,
    height: 60,
    borderRadius: 30,
    backgroundColor: THEME.tabBarBg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: THEME.tabBarBorder,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  pillContainer: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  pillActive: {
    backgroundColor: THEME.tabBarActivePill,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 0.15,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
});
