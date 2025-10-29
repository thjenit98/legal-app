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
  const [recordSecond, setRecordSecond] = useState(0);
  const [isStarted, setIsStarted] = useState(false);
  const [text, setText] = useState('');
  const subscriptionRef = useRef<any>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // request permissions early
    SpeechRecognizer.requestPermissions().then((res: any) => {
      console.log('perm', res);
      // if (!res.microphone) {
      //   Alert.alert('Permission', 'Microphone permission is required');
      // }
    });

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startRecording = () => {
    intervalRef.current = setInterval(() => {
      setRecordSecond(prev => prev + 1);
    }, 1000);

    setText('');
    subscriptionRef.current = startListening((t) => {
      setText(t);
    });

    setIsStarted(true);
  }

  const stopRecording = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setRecordSecond(0);
    stopListening(subscriptionRef.current);

    Alert.alert('Transcription', text || 'No text transcribed');
    setIsStarted(false);
  }

  return (
    <View style={styles.container}>
      <Text style={{ fontSize: 32, fontWeight: 700 }}>Welcome to LegalApp</Text>
      <Text style={{ fontSize: 24, color: 'red', marginTop: 100 }}>{recordSecond} s</Text>
      {isStarted ? (
        <Button title='Stop record' color={'red'} onPress={() => stopRecording()}></Button>
      ) : (
        <Button title='Start record' onPress={() => startRecording()}></Button>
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
