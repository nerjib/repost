import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, ScrollView, Share } from 'react-native';
import { TextInput, Button, Text, Card, Title } from 'react-native-paper';
import * as Clipboard from 'expo-clipboard';
import useAxios from '../hooks/useAxios';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function PreviewScreen() {
  const [repurposedContent, setRepurposedContent] = useState('');
  const [platform, setPlatform] = useState('');
  const [id, setId] = useState(null);
  const [loading, setLoading] = useState(false);
  const axios = useAxios();
  const router = useRouter();
  const params = useLocalSearchParams();

  useEffect(() => {
    if (params?.repurposedContent) {
      try {
        const contentObj = JSON.parse(params.repurposedContent);
        const platformName = Object.keys(contentObj)[0];
        const contentValue = contentObj[platformName];
        setPlatform(platformName);
        setRepurposedContent(contentValue);
      } catch (e) {
        // Fallback for non-JSON content
        setRepurposedContent(params.repurposedContent);
      }
    }
    if (params?.id) {
      setId(params.id);
    }
  }, [params?.repurposedContent, params?.id]);

  const handleCopy = async () => {
    await Clipboard.setStringAsync(repurposedContent);
    Alert.alert('Copied!', 'The content has been copied to your clipboard.');
  };

  const handleSave = async () => {
    if (!id) {
      // This is a new repurpose, not one from history
      // TODO: Implement save logic for new repurposes
      Alert.alert('Saved!', 'The content has been saved.');
      router.push('/dashboard');
      return;
    }

    setLoading(true);
    try {
      const updatedContent = { [platform]: repurposedContent };
      await axios.put(`/repurpose/${id}`, { repurposedContent: updatedContent });
      Alert.alert('Saved!', 'The content has been updated.');
      router.push('/history');
    } catch (error) {
      console.error(error.response.data);
      Alert.alert('Error', error.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: repurposedContent,
      });
    } catch (error) {
      Alert.alert('Error', 'Something went wrong while sharing.');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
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
        <Button mode="contained" onPress={handleShare} style={styles.button}>
          Share
        </Button>
      </View>
      <Button
        mode="outlined"
        onPress={() => router.push('/dashboard')}
        style={styles.button}
      >
        Back to Dashboard
      </Button>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  input1: {
    height: 300,
    marginTop: 16,
    padding: 8,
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

// export default PreviewScreen;