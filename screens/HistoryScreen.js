import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { Text, Button, Card, Title, Paragraph, ActivityIndicator } from 'react-native-paper';
import useAxios from '../hooks/useAxios';

const HistoryScreen = ({ navigation }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const axios = useAxios();

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/repurpose/history');
      setHistory(response.data);
    } catch (error) {
      console.error(error.response.data);
      Alert.alert('Error', error.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [axios]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchHistory();
    });

    return unsubscribe;
  }, [navigation, fetchHistory]);

  const handleItemPress = (item) => {
    navigation.navigate('Preview', {
      id: item.id,
      repurposedContent: JSON.stringify(item.repurposed_content),
    });
  };

  const renderItem = ({ item }) => (
    <Card style={styles.card} onPress={() => handleItemPress(item)}>
      <Card.Content>
        <Title>Original Content</Title>
        <Paragraph>{item.original_content}</Paragraph>
        <Title>Repurposed</Title>
        <Paragraph>{JSON.stringify(item.repurposed_content)}</Paragraph>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>History</Text>
      {loading ? (
        <ActivityIndicator animating={true} size="large" />
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          ListEmptyComponent={<Text>No history found.</Text>}
          onRefresh={fetchHistory}
          refreshing={loading}
          contentContainerStyle={styles.list}
        />
      )}
      <Button
        mode="contained"
        onPress={() => navigation.navigate('Dashboard')}
        style={styles.button}
      >
        Back to Dashboard
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  list: {
    flexGrow: 1,
  },
  card: {
    marginBottom: 16,
  },
  button: {
    marginTop: 16,
  },
});

export default HistoryScreen;
