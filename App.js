import 'react-native-gesture-handler';
import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { registerRootComponent } from 'expo';
import { ActivityIndicator, View } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import { StripeProvider } from '@stripe/stripe-react-native';
// import { STRIPE_PUBLISHABLE_KEY } from '@env';

import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import DashboardScreen from './screens/DashboardScreen';
import HistoryScreen from './screens/HistoryScreen';
import PreviewScreen from './screens/PreviewScreen';
import UpgradeScreen from './screens/UpgradeScreen';

const Stack = createStackNavigator();
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51KXxY2LJq3...'; // Replace with your actual key

const AuthStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const AppStack = () => (
  <Stack.Navigator>
    <Stack.Screen name="Dashboard" component={DashboardScreen} />
    <Stack.Screen name="History" component={HistoryScreen} />
    <Stack.Screen name="Preview" component={PreviewScreen} />
    <Stack.Screen name="Upgrade" component={UpgradeScreen} />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const { token, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {token ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <PaperProvider>
        <StripeProvider
          publishableKey={STRIPE_PUBLISHABLE_KEY}
          enableCryptoOnramp={false}
        >
          <AppNavigator />
        </StripeProvider>
      </PaperProvider>
    </AuthProvider>
  );
};

registerRootComponent(App);