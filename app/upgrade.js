import React, { useEffect, useState, useContext } from 'react';
import { View, StyleSheet, Alert, Platform } from 'react-native';
import { Text, Button } from 'react-native-paper';
import Purchases from 'react-native-purchases';
import { AuthContext } from '../context/AuthContext';
import { useRouter } from 'expo-router';

export default function UpgradeScreen() {
  const { isPro, checkSubscription } = useContext(AuthContext);
  const [offerings, setOfferings] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const getOfferings = async () => {
      try {
        const offerings = await Purchases.getOfferings();
        if (offerings.current !== null) {
          setOfferings(offerings.current);
        }
      } catch (e) {
        console.warn('Error getting offerings: ', e);
      }
    };

    getOfferings();
  }, []);

  const handlePurchase = async (pkg) => {
    try {
      await Purchases.purchasePackage(pkg);
      await checkSubscription();
      Alert.alert('Purchase Successful', 'You have successfully upgraded to Pro!');
      router.back();
    } catch (e) {
      if (!e.userCancelled) {
        console.warn('Error making purchase: ', e);
      }
    }
  };

  if (isPro) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>You are a Pro User!</Text>
        <Button
          mode="outlined"
          onPress={() => router.back()}
          style={styles.button}
        >
          Go Back
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upgrade to Pro</Text>
      <Text style={styles.text}>
        Upgrade to a Pro plan to get unlimited repurposes and access to premium features.
      </Text>
      {offerings && offerings.availablePackages.map((pkg) => (
        <Button
          key={pkg.identifier}
          mode="contained"
          onPress={() => handlePurchase(pkg)}
          style={styles.button}
        >
          {`Upgrade Now for ${pkg.product.priceString}`}
        </Button>
      ))}
      <Button
        mode="outlined"
        onPress={() => router.back()}
        style={styles.button}
      >
        Go Back
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  text: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    marginTop: 8,
  },
});

// export default UpgradeScreen;
