import { NativeModules, NativeEventEmitter } from 'react-native';

const { SpeechRecognizer } = NativeModules;
const speechEmitter = new NativeEventEmitter(SpeechRecognizer);

type Subscription = { remove: () => void };

export const startListening = (
    onText: (text: string) => void,
): Subscription | undefined => {
    const sub = speechEmitter.addListener('onTranscription', (event) => {
        onText(event.text);
    });

    SpeechRecognizer.requestPermissions()
        .then(() => SpeechRecognizer.startRecording())
        .catch((err: any) => {
            console.error('Speech permission or start error:', err);
        });

    return sub;
};

export const stopListening = (sub?: Subscription) => {
    try {
        SpeechRecognizer.stopRecording();
    } catch (err) {
        console.warn('Stop recording error:', err);
    }
    sub?.remove?.();
};
