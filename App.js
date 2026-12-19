import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { AppDataProvider } from './src/context/AppDataContext';
import RootNavigator from './src/navigation/RootNavigator';

/**
 * Uygulama giriş noktası. Burada yalnızca global sağlayıcılar bulunur;
 * iş mantığı ve ekranlar `src/` altındadır.
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppDataProvider>
          <StatusBar style="dark" />
          <RootNavigator />
        </AppDataProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
