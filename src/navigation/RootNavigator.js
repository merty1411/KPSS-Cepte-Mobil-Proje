import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import useAuth from '../hooks/useAuth';
import { navigationTheme } from './navigationTheme';
import AuthNavigator from './AuthNavigator';
import AppNavigator from './AppNavigator';
import LoadingView from '../components/common/LoadingView';

/**
 * Kök gezinti: oturum durumuna göre Auth veya App akışını gösterir.
 * Oturum açıldığında/kapandığında geçiş otomatik olur (manuel navigate gerekmez).
 */
export default function RootNavigator() {
  const { initializing, isAuthenticated } = useAuth();

  if (initializing) return <LoadingView />;

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
