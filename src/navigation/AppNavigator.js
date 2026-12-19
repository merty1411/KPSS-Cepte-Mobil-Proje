import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from './routes';
import { stackScreenOptions } from './navigationTheme';
import MainTabNavigator from './MainTabNavigator';
import QuizScreen from '../screens/quiz/QuizScreen';
import FavoritesScreen from '../screens/favorites/FavoritesScreen';

const Stack = createNativeStackNavigator();

/**
 * Oturum açmış kullanıcının akışı: alt sekmeler + sekmelerin üzerine açılan ekranlar.
 * Test ekranı tam ekran açılır, böylece sekme çubuğu çözüm sırasında dikkat dağıtmaz.
 */
export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen name={ROUTES.MAIN_TABS} component={MainTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name={ROUTES.QUIZ} component={QuizScreen} options={{ title: 'Test' }} />
      <Stack.Screen name={ROUTES.FAVORITES} component={FavoritesScreen} options={{ title: 'Favorilerim' }} />
    </Stack.Navigator>
  );
}
