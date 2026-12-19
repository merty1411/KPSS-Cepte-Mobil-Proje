import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ROUTES } from './routes';
import { colors, fontFamily } from '../theme';
import HomeScreen from '../screens/home/HomeScreen';
import LessonsScreen from '../screens/lessons/LessonsScreen';
import MistakesScreen from '../screens/mistakes/MistakesScreen';
import StatisticsScreen from '../screens/statistics/StatisticsScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

const Tab = createBottomTabNavigator();

const TAB_CONFIG = {
  [ROUTES.HOME]: { label: 'Ana Sayfa', icon: 'home' },
  [ROUTES.LESSONS]: { label: 'Dersler', icon: 'library' },
  [ROUTES.MISTAKES]: { label: 'Yanlışlarım', icon: 'close-circle' },
  [ROUTES.STATISTICS]: { label: 'İstatistik', icon: 'stats-chart' },
  [ROUTES.PROFILE]: { label: 'Profil', icon: 'person' },
};

/** Ana alt sekme gezintisi. Her sekme kendi başlığını ekran içinde çizer. */
export default function MainTabNavigator() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const cfg = TAB_CONFIG[route.name];
        return {
          headerShown: false,
          tabBarLabel: cfg.label,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: {
            fontFamily: fontFamily.sansMedium,
            fontSize: 11,
            fontWeight: '600',
          },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            height: 60 + insets.bottom,
            paddingTop: 6,
            paddingBottom: Platform.OS === 'ios' ? insets.bottom : Math.max(insets.bottom, 8),
          },
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? cfg.icon : `${cfg.icon}-outline`} size={22} color={color} />
          ),
        };
      }}
    >
      <Tab.Screen name={ROUTES.HOME} component={HomeScreen} />
      <Tab.Screen name={ROUTES.LESSONS} component={LessonsScreen} />
      <Tab.Screen name={ROUTES.MISTAKES} component={MistakesScreen} />
      <Tab.Screen name={ROUTES.STATISTICS} component={StatisticsScreen} />
      <Tab.Screen name={ROUTES.PROFILE} component={ProfileScreen} />
    </Tab.Navigator>
  );
}
