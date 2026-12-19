import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
} from '@expo-google-fonts/barlow-condensed';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';

import { SkedColors } from './src/theme/theme';
import { StorageService } from './src/services/storageService';
import { LoginScreen } from './src/screens/LoginScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { UmsAuthBridgeModal } from './src/components/UmsAuthBridgeModal';

export default function App() {
  const [fontsLoaded] = useFonts({
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  const [userId, setUserId] = useState<string>('');
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);
  const [showBridge, setShowBridge] = useState<boolean>(false);
  const [pendingUserId, setPendingUserId] = useState<string>('');
  const [pendingPassword, setPendingPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  useEffect(() => {
    StorageService.getUserId().then((savedId) => {
      setUserId(savedId);
      setCheckingAuth(false);
    });
  }, []);

  const handleStartLogin = (uid: string, pwd: string) => {
    setPendingUserId(uid);
    setPendingPassword(pwd);
    setLoginError('');
    setShowBridge(true);
  };

  const handleDemoMode = async () => {
    await StorageService.seedDemoData();
    const savedId = await StorageService.getUserId();
    setUserId(savedId);
  };

  const handleLogout = async () => {
    await StorageService.clearAll();
    setUserId('');
  };

  if (!fontsLoaded || checkingAuth) {
    return (
      <View style={styles.splash}>
        <StatusBar style="light" />
        <ActivityIndicator size="small" color={SkedColors.blaze} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {userId ? (
        <DashboardScreen
          userId={userId}
          onLogout={handleLogout}
          onRequestReSync={() => {
            setPendingUserId(userId);
            setPendingPassword('');
            setShowBridge(true);
          }}
        />
      ) : (
        <LoginScreen
          initialUserId={pendingUserId}
          initialError={loginError}
          onStartLogin={handleStartLogin}
          onDemoMode={handleDemoMode}
        />
      )}

      <UmsAuthBridgeModal
        visible={showBridge}
        userId={pendingUserId || userId}
        password={pendingPassword}
        onDismiss={() => setShowBridge(false)}
        onError={(err) => {
          setShowBridge(false);
          setLoginError(err);
        }}
        onSuccess={(syncedUid) => {
          setShowBridge(false);
          setUserId(syncedUid);
          setLoginError('');
        }}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: SkedColors.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
