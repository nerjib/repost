import React, { useContext } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Card, Title, Paragraph, Text } from 'react-native-paper';
import { AuthContext } from '../../context/AuthContext';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const { logout, isPro, proExpirationDate } = useContext(AuthContext);
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Title style={styles.title}>Profile</Title>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Subscription</Title>
          {isPro ? (
            <>
              <Paragraph>You are a Pro user!</Paragraph>
              <Paragraph>
                Your subscription is valid until: {new Date(proExpirationDate).toLocaleDateString()}
              </Paragraph>
            </>
          ) : (
            <>
              <Paragraph>You are using the free version.</Paragraph>
              <Button
                mode="contained"
                onPress={() => router.push('/upgrade')}
                style={styles.button}
              >
                Upgrade to Pro
              </Button>
            </>
          )}
        </Card.Content>
      </Card>

      <Button
        mode="outlined"
        onPress={logout}
        style={styles.button}
      >
        Logout
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  card: {
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
  },
});