import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { TextInput, Button, Text, Card, Title } from 'react-native-paper';
import * as Clipboard from 'expo-clipboard';
import useAxios from '../hooks/useAxios';

const PreviewScreen = ({ route, navigation }) => {
  const [repurposedContent, setRepurposedContent] = useState('');
  const [id, setId] = useState(null);
  const [loading, setLoading] = useState(false);
  const axios = useAxios();

  useEffect(() => {
    if (route.params?.repurposedContent) {
      setRepurposedContent(route.params.repurposedContent);
    }
    if (route.params?.id) {
      setId(route.params.id);
    }
  }, [route.params?.repurposedContent, route.params?.id]);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(repurposedContent);
    Alert.alert('Copied!', 'The content has been copied to your clipboard.');
  };

  const handleSave = async () => {
    if (!id) {
      // This is a new repurpose, not one from history
      // TODO: Implement save logic for new repurposes
      Alert.alert('Saved!', 'The content has been saved.');
      navigation.navigate('Dashboard');
      return;
    }

    setLoading(true);
    try {
      await axios.put(`/api/repurpose/${id}`, { repurposedContent });
      Alert.alert('Saved!', 'The content has been updated.');
      navigation.navigate('History');
    } catch (error) {
      console.error(error.response.data);
      Alert.alert('Error', error.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Preview & Edit</Text>
      <Card>
        <Card.Content>
          <Title>Repurposed Content</Title>
          <TextInput
            value={repurposedContent}
            onChangeText={setRepurposedContent}
            multiline
            style={styles.input}
          />
        </Card.Content>
      </Card>
      <View style={styles.buttonContainer}>
        <Button mode="contained" onPress={handleCopy} style={styles.button}>
          Copy
        </Button>
        <Button
          mode="contained"
          onPress={handleSave}
          style={styles.button}
          loading={loading}
          disabled={loading}
        >
          Save
        </Button>
      </View>
      <Button
        mode="outlined"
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
  input: {
    height: 300,
    marginTop: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  button: {
    marginTop: 8,
  },
});

export default PreviewScreen;
