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
    label: 'Workout',
    activeIcon: 'barbell',
    inactiveIcon: 'barbell-outline',
  },
  Diet: {
    label: 'Diet',
    activeIcon: 'restaurant',
    inactiveIcon: 'restaurant-outline',
  },
  Stats: {
    label: 'Stats',
    activeIcon: 'stats-chart',
    inactiveIcon: 'stats-chart-outline',
  },
  Settings: {
    label: 'Settings',
    activeIcon: 'settings',
    inactiveIcon: 'settings-outline',
  },
};

function TabItem({ route, isFocused, onPress, onLongPress }) {
  const config = TAB_CONFIG[route.name] || {
    label: route.name,
    activeIcon: 'apps',
    inactiveIcon: 'apps-outline',
  };

  const scaleAnim = useRef(new Animated.Value(isFocused ? 1 : 0.94)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isFocused ? 1 : 0.94,
      friction: 6,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [isFocused]);

  const activeColor = THEME.tabBarActive || THEME.neon || '#38bdf8';
  const inactiveColor = THEME.tabBarInactive || '#8292a2';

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
          size={22}
          color={isFocused ? activeColor : inactiveColor}
        />
      </Animated.View>
      <Text
        style={[
          styles.tabLabel,
          { color: isFocused ? activeColor : inactiveColor },
          isFocused && styles.tabLabelActive,
        ]}
        numberOfLines={1}
      >
        {config.label}
      </Text>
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
      style={[
        styles.floatingContainer,
        { bottom: bottomMargin },
      ]}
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
    left: 16,
    right: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingBar: {
    width: '100%',
    height: 64,
    borderRadius: 32,
    backgroundColor: '#17212bf5',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  pillContainer: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 16,
    marginBottom: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  pillActive: {
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    fontWeight: '700',
  },
});
