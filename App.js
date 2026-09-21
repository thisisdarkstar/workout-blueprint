import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from 'expo-font';

import { AppProvider, useApp } from './src/context/AppContext';
import { THEME } from './src/constants/theme';
import ErrorBoundary from './src/components/common/ErrorBoundary';
import AnimatedSplashScreen from './src/components/common/AnimatedSplashScreen';
import ExitConfirmProvider from './src/components/common/ExitConfirmProvider';

import OnboardingScreen from './src/screens/OnboardingScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import DietScreen from './src/screens/DietScreen';
import StatsScreen from './src/screens/StatsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import PlanEditorScreen from './src/screens/PlanEditorScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = 60 + insets.bottom;

  return (
    <Tab.Navigator
      backBehavior="none"
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Workout: focused ? 'barbell' : 'barbell-outline',
            Diet: focused ? 'restaurant' : 'restaurant-outline',
            Stats: focused ? 'bar-chart' : 'bar-chart-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: THEME.neon,
        tabBarInactiveTintColor: THEME.textSecondary,
        tabBarStyle: {
          backgroundColor: THEME.panel,
          borderTopColor: THEME.border,
          borderTopWidth: 1,
          height: tabBarHeight,
          paddingBottom: insets.bottom || 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: { fontSize: 11 },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Workout" component={WorkoutScreen} />
      <Tab.Screen name="Diet" component={DietScreen} />
      <Tab.Screen name="Stats" component={StatsScreen} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { onboardingComplete, loading } = useApp();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: THEME.background }}>
        <ActivityIndicator color={THEME.neon} size="large" />
      </View>
    );
  }

  if (!onboardingComplete) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabs} options={{ animation: 'none' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="PlanEditor" component={PlanEditorScreen} options={{ animation: 'slide_from_right' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ ...Ionicons.font });
  const [splashVisible, setSplashVisible] = useState(true);
  const navigationRef = useNavigationContainerRef();

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: THEME.background }} />;
  }

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AppProvider>
          <View style={{ flex: 1, backgroundColor: THEME.background }}>
            <NavigationContainer ref={navigationRef}>
              <StatusBar style="light" backgroundColor={THEME.background} />
              <ExitConfirmProvider navigationRef={navigationRef}>
                <RootNavigator />
              </ExitConfirmProvider>
            </NavigationContainer>
            {splashVisible && (
              <AnimatedSplashScreen onFinish={() => setSplashVisible(false)} />
            )}
          </View>
        </AppProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
