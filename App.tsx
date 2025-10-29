import { useEffect, useRef, useState } from 'react';
import { Alert, Button, StatusBar, StyleSheet, Text, useColorScheme, View } from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';

import { NativeModules } from 'react-native';
import { startListening, stopListening } from './SpeechRecognizer';

const { SpeechRecognizer } = NativeModules;


function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() {
  const [recordMinute, setRecordMinute] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [text, setText] = useState('');
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    // request permissions early
    SpeechRecognizer.requestPermissions().then((res: any) => {
      console.log('perm', res);
      // if (!res.microphone) {
      //   Alert.alert('Permission', 'Microphone permission is required');
      // }
    });
  }, []);

  const record = (recording: boolean) => {
    const interval = setInterval(() => {
      setRecordMinute((prev) => prev + 1);
    }, 60000);

    if (!recording) {
      clearInterval(interval);
      setRecordMinute(0);
      stopListening(subscriptionRef.current);

      Alert.alert('Transcription', text || 'No text transcribed');
    } else {
      setText('');
      subscriptionRef.current = startListening((t) => {
        setText(t);
      });
    }

    setIsStarted(recording);
  }

  return (
    <View style={styles.container}>
      <Text style={{ fontSize: 32, fontWeight: 700 }}>Welcome to LegalApp</Text>
      <Text style={{ fontSize: 24, color: 'red', marginTop: 100 }}>{recordMinute} m</Text>
      {isStarted ? (
        <Button title='Stop record' color={'red'} onPress={() => record(false)}></Button>
      ) : (
        <Button title='Start record' onPress={() => record(true)}></Button>
      )}
      <Text style={{ padding: 16 }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16
  },
});

export default App;
