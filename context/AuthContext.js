import React, { createContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import Purchases from 'react-native-purchases';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPro, setIsPro] = useState(false);
  const [proExpirationDate, setProExpirationDate] = useState(null);

  const checkSubscription = async () => {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      console.log('Customer Info: ', customerInfo);
      const isProUser = typeof customerInfo.entitlements.active['guntu Pro'] !== 'undefined';
      setIsPro(isProUser);
      if (isProUser) {
        setProExpirationDate(customerInfo.entitlements.active['guntu Pro'].expirationDate);
      }
    } catch (e) {
      console.warn('Error checking subscription status: ', e);
    }
  };

  useEffect(() => {
    const loadToken = async () => {
      const storedToken = await SecureStore.getItemAsync('userToken');
      if (storedToken) {
        setToken(storedToken);
      }
      setLoading(false);
    };

    loadToken();
  }, []);

  const login = async (newToken, userId) => {
    setToken(newToken);
    console.log("RevenueCat login successful, user ID:<<<>>>>", userId);

    await SecureStore.setItemAsync('userToken', newToken);
    if (userId) {
      try {
        // const loginResult = await Purchases.logIn(userId);
        const loginResult = await Purchases.getCustomerInfo();
        // console.log("RevenueCat login successful, user ID:<<<>>>>", loginResult.originalAppUserId);

        const revenuecat_user_id = loginResult.originalAppUserId;
        if (revenuecat_user_id) {
          const api = axios.create({
            baseURL: 'https://ruwassa-69889b243ddb.herokuapp.com/api/v1/repurpose', // Adjust this if your backend is on a different port
          });
          await api.post('/auth/link-revenuecat', 
            { revenuecat_user_id },
            { headers: { Authorization: `Bearer ${newToken}` } }
          );
        }
      } catch (e) {
        console.warn("Error with RevenueCat login or linking user ID", e);
      }
    }
    await checkSubscription();
  };

  const logout = async () => {
    setToken(null);
    setIsPro(false);
    setProExpirationDate(null);
    await SecureStore.deleteItemAsync('userToken');
    await Purchases.logOut(); // Log out from RevenueCat
  };

  return (
    <AuthContext.Provider value={{ token, loading, isPro, proExpirationDate, login, logout, checkSubscription }}>
      {children}
    </AuthContext.Provider>
  );
};