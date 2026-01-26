import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, Button } from 'react-native-paper';

const UpgradeScreen = ({ navigation }) => {
  const handleUpgrade = () => {
    Alert.alert('Upgrade', 'Upgrade button pressed!');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upgrade to Pro</Text>
      <Text style={styles.text}>
        Upgrade to a Pro plan to get unlimited repurposes and access to premium features.
      </Text>
      <Button
        mode="contained"
        onPress={handleUpgrade}
        style={styles.button}
      >
        Upgrade Now for $19/month
      </Button>
      <Button
        mode="outlined"
        onPress={() => navigation.goBack()}
        style={styles.button}
      >
        Go Back
      </Button>
      {/* Removed Paystack/InAppPurchases component */}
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

export default UpgradeScreen;
