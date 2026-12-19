import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES } from './routes';
import { stackScreenOptions } from './navigationTheme';
import MainTabNavigator from './MainTabNavigator';
import TopicListScreen from '../screens/lessons/TopicListScreen';
import QuizScreen from '../screens/quiz/QuizScreen';
import QuizResultScreen from '../screens/quiz/QuizResultScreen';
import MistakesScreen from '../screens/mistakes/MistakesScreen';
import StatisticsScreen from '../screens/statistics/StatisticsScreen';
import QuestionDetailScreen from '../screens/favorites/QuestionDetailScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import ChangePasswordScreen from '../screens/auth/ChangePasswordScreen';

const Stack = createNativeStackNavigator();

/**
 * Oturum açmış kullanıcının akışı: alt sekmeler + sekmelerin üzerine açılan ekranlar.
 * Test çözme ve test sonuç ekranları tam ekran açılır.
 */
export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen name={ROUTES.MAIN_TABS} component={MainTabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name={ROUTES.TOPIC_LIST} component={TopicListScreen} options={{ title: 'Konular' }} />
      <Stack.Screen
        name={ROUTES.QUIZ}
        component={QuizScreen}
        options={{ title: 'Test', gestureEnabled: false }}
      />
      <Stack.Screen
        name={ROUTES.QUIZ_RESULT}
        component={QuizResultScreen}
        options={{ title: 'Test Sonucu', headerBackVisible: false, gestureEnabled: false }}
      />
      <Stack.Screen name={ROUTES.MISTAKES} component={MistakesScreen} options={{ title: 'Yanlışlarım' }} />
      <Stack.Screen name={ROUTES.STATISTICS} component={StatisticsScreen} options={{ title: 'İstatistikler' }} />
      <Stack.Screen name={ROUTES.QUESTION_DETAIL} component={QuestionDetailScreen} options={{ title: 'Soru Detayı' }} />
      <Stack.Screen name={ROUTES.EDIT_PROFILE} component={EditProfileScreen} options={{ title: 'Profili Düzenle' }} />
      <Stack.Screen name={ROUTES.CHANGE_PASSWORD} component={ChangePasswordScreen} options={{ title: 'Şifre Değiştir' }} />
    </Stack.Navigator>
  );
}
