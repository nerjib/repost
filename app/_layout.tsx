import React, { useEffect, useContext } from 'react';
import { Stack, useRouter, Redirect } from 'expo-router';
import Purchases from 'react-native-purchases';
import { AuthProvider, AuthContext } from '../context/AuthContext';
import { ActivityIndicator, View } from 'react-native';

const REVENUECAT_API_KEY = 'test_qxZDknVNdnDfvQWVqucLrxIHBJc';

export default function RootLayout() {
  useEffect(() => {
    Purchases.setLogLevel(Purchases.LOG_LEVEL.DEBUG);
    Purchases.configure({ apiKey: REVENUECAT_API_KEY });
  }, []);

  return (
    <AuthProvider>
      <LayoutContent />
    </AuthProvider>
  );
}

function LayoutContent() {
  const { token, loading, checkSubscription } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (token) {
        // User is logged in, redirect to dashboard if they are on login/register
        // Also check subscription status
        checkSubscription();
        if (router.canGoBack()) {
          router.replace('/dashboard');
        } else {
          router.replace('/dashboard');
        }
      } else {
        // User is not logged in, redirect to login
        router.replace('/login');
      }
    }
  }, [token, loading, router, checkSubscription]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="dashboard" options={{ headerShown: false }} />
      <Stack.Screen name="upgrade" options={{ headerShown: false }} />
      <Stack.Screen name="history" options={{ headerShown: false }} />
      <Stack.Screen name="preview" options={{ headerShown: false }} />
    </Stack>
  );
}
