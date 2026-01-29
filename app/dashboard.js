import React, { useState, useContext, useCallback } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import useAxios from '../hooks/useAxios';
import { AuthContext } from '../context/AuthContext';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';

export default function DashboardScreen() {
  const [content, setContent] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [platform, setPlatform] = useState('Twitter');
  const [tone, setTone] = useState('Casual');
  const [loading, setLoading] = useState(false);
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const axios = useAxios();
  const { logout, isPro, proExpirationDate, checkSubscription } = useContext(AuthContext);
  const router = useRouter();

  useFocusEffect(
    useCallback(() => {
      checkSubscription();
    }, [checkSubscription])
  );

  const handleRepurpose = async () => {
    if (!content) {
      Alert.alert('Error', 'Content is required');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post('/api/repurpose', {
        content,
        platform,
        tone,
      });
      const newRepurpose = response.data;
      router.push({ pathname: '/preview', params: { id: newRepurpose.id, repurposedContent: JSON.stringify(newRepurpose.repurposed_content) } });
    } catch (error) {
      console.error(error.response.data);
      if (error.response?.status === 402) {
        Alert.alert(
          'Upgrade Required',
          error.response?.data?.error || 'You have reached your free limit. Please upgrade to continue.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Upgrade', onPress: () => router.push('/upgrade') },
          ]
        );
      } else {
        Alert.alert('Error', error.response?.data?.error || 'Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChooseFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/plain', 'text/markdown'],
        copyToCacheDirectory: true,
      });

      if (res.type === 'success') {
        const c = await FileSystem.readAsStringAsync(res.uri);
        setContent(c);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGetTranscript = async () => {
    if (!youtubeUrl) {
      Alert.alert('Error', 'YouTube URL is required');
      return;
    }
    setTranscriptLoading(true);
    try {
      const response = await axios.post('/api/youtube/transcript', { url: youtubeUrl });
      setContent(response.data.transcript);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong while getting the transcript.');
    } finally {
      setTranscriptLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Repurpose Content</Text>
      {isPro ? (
        <View style={styles.proUserContainer}>
          <Text style={styles.proUserText}>You are a Pro User!</Text>
          <Text style={styles.proUserText}>
            Subscription expires on: {new Date(proExpirationDate).toLocaleDateString()}
          </Text>
        </View>
      ) : (
        <Button
          mode="outlined"
          onPress={() => router.push('/upgrade')}
          style={styles.button}
        >
          Upgrade to Pro
        </Button>
      )}
      <Button
        mode="outlined"
        onPress={handleChooseFile}
        style={styles.button}
      >
        Choose File (.txt, .md)
      </Button>
      <TextInput
        label="Or paste YouTube URL"
        value={youtubeUrl}
        onChangeText={setYoutubeUrl}
        style={styles.inputShort}
      />
      <Button
        mode="outlined"
        onPress={handleGetTranscript}
        style={styles.button}
        loading={transcriptLoading}
        disabled={transcriptLoading}
      >
        Get Transcript
      </Button>
      <TextInput
        label="Content"
        value={content}
        onChangeText={setContent}
        multiline
        style={styles.input}
      />
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={platform}
          onValueChange={(itemValue) => setPlatform(itemValue)}
        >
          <Picker.Item label="Twitter" value="Twitter" />
          <Picker.Item label="LinkedIn" value="LinkedIn" />
          <Picker.Item label="Instagram" value="Instagram" />
        </Picker>
      </View>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={tone}
          onValueChange={(itemValue) => setTone(itemValue)}
        >
          <Picker.Item label="Casual" value="Casual" />
          <Picker.Item label="Professional" value="Professional" />
          <Picker.Item label="Witty" value="Witty" />
        </Picker>
      </View>
      <Button
        mode="contained"
        onPress={handleRepurpose}
        loading={loading}
        disabled={loading}
        style={styles.button}
      >
        Repurpose
      </Button>
      <Button
        mode="outlined"
        onPress={() => router.push('/history')}
        style={styles.button}
      >
        View History
      </Button>
      <Button
        mode="text"
        onPress={logout}
        style={styles.button}
      >
        Logout
      </Button>
      <View style={{ height: 32 }} />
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
  input: {
    height: 150,
    marginBottom: 12,
  },
  inputShort: {
    marginBottom: 12,
  },
  pickerContainer: {
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 12,
    borderRadius: 4,
  },
  button: {
    marginTop: 8,
  },
  proUserContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  proUserText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});