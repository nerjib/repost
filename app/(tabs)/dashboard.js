import React, { useState, useContext, useCallback } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { TextInput, Button, Text, Card, Title, Paragraph } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import useAxios from '../../hooks/useAxios';
import { AuthContext } from '../../context/AuthContext';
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
      const response = await axios.post('/repurpose', {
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

      if (!res.canceled && res.assets && res.assets.length > 0) {
        const file = new File(res.assets[0].uri);
        const c = await file.read();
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
      const response = await axios.post('/youtube/transcript', { url: youtubeUrl });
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
      <View style={styles.header}>
        <Title style={styles.title}>Repost</Title>
        {isPro ? (
          <View style={styles.proUserContainer}>
            <Text style={styles.proUserText}>PRO</Text>
          </View>
        ) : (
          <Button
            mode="outlined"
            onPress={() => router.push('/upgrade')}
            style={styles.upgradeButton}
            labelStyle={styles.upgradeButtonText}
          >
            Upgrade
          </Button>
        )}
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Title>From YouTube</Title>
          <TextInput
            label="YouTube URL"
            value={youtubeUrl}
            onChangeText={setYoutubeUrl}
            style={styles.input}
          />
          <Button
            mode="contained"
            onPress={handleGetTranscript}
            loading={transcriptLoading}
            disabled={transcriptLoading}
            style={styles.button}
          >
            Get Transcript
          </Button>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>From File</Title>
          <Button
            mode="outlined"
            onPress={handleChooseFile}
            style={styles.button}
          >
            Choose File (.txt, .md)
          </Button>
        </Card.Content>
      </Card>
      
      <Card style={styles.card}>
        <Card.Content>
          <Title>Your Content</Title>
          <TextInput
            label="Content"
            value={content}
            onChangeText={setContent}
            multiline
            style={styles.inputContent}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title>Repurpose Options</Title>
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
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        onPress={handleRepurpose}
        loading={loading}
        disabled={loading}
        style={styles.button}
      >
        Repurpose
      </Button>

      <View style={styles.footerButtons}>
        <Button
          mode="outlined"
          onPress={() => router.push('/history')}
          style={styles.footerButton}
        >
          View History
        </Button>
        <Button
          mode="text"
          onPress={logout}
          style={styles.footerButton}
        >
          Logout
        </Button>
      </View>
      <View style={{ height: 32 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  proUserContainer: {
    backgroundColor: 'gold',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  proUserText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'black',
  },
  upgradeButton: {
    borderColor: 'gold',
  },
  upgradeButtonText: {
    color: 'gold',
  },
  card: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 12,
  },
  inputContent: {
    height: 150,
    marginBottom: 12,
  },
  pickerContainer: {
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 12,
    borderRadius: 4,
    justifyContent: 'center',
  },
  button: {
    marginTop: 8,
  },
  footerButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  footerButton: {
    flex: 1,
    marginHorizontal: 8,
  }
});