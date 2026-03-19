import { useCallback, useState, useRef, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { deepgramService } from '../services/DeepgramService';
import { expandShortcuts } from '../utils/shortcuts';

export const useDictation = () => {
    const [isRecording, setIsRecording] = useState(false);
    const [finalTranscript, setFinalTranscript] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const recordingRef = useRef<Audio.Recording | null>(null);

    useEffect(() => {
        return () => {
            if (recordingRef.current) {
                recordingRef.current.stopAndUnloadAsync();
            }
        };
    }, []);

    const startListening = async () => {
        try {
            const permission = await Audio.requestPermissionsAsync();
            if (permission.status !== 'granted') return;

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const recordingOptions: Audio.RecordingOptions = {
                android: {
                    extension: '.wav',
                    outputFormat: (Audio.AndroidOutputFormat as any).DEFAULT,
                    audioEncoder: (Audio.AndroidAudioEncoder as any).DEFAULT,
                    sampleRate: 16000,
                    numberOfChannels: 1,
                    bitRate: 128000,
                },
                ios: {
                    extension: '.wav',
                    outputFormat: (Audio.IOSOutputFormat as any).LINEARPCM,
                    audioQuality: (Audio.IOSAudioQuality as any).MAX,
                    sampleRate: 16000,
                    numberOfChannels: 1,
                    bitRate: 128000,
                    linearPCMBitDepth: 16,
                    linearPCMIsBigEndian: false,
                    linearPCMIsFloat: false,
                },
                web: {},
            };

            const { recording } = await Audio.Recording.createAsync(recordingOptions);

            recordingRef.current = recording;
            setIsRecording(true);
            setInterimTranscript('Recording...');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (err) {
            console.error('Failed to start recording', err);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const stopListening = async () => {
        if (!recordingRef.current) return;

        try {
            setIsRecording(false);
            setInterimTranscript('Transcribing...');

            await recordingRef.current.stopAndUnloadAsync();
            const uri = recordingRef.current.getURI();
            recordingRef.current = null;

            if (uri) {
                const transcript = await deepgramService.transcribeAudioFile(uri);
                const expanded = expandShortcuts(transcript);
                setFinalTranscript(expanded);
                setInterimTranscript('');

                if (expanded) {
                    // Raw transcript is set — HomeScreen will trigger Gemini polishing.
                    // Do NOT copy to clipboard here. Only the final AI output gets copied.
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }
            }
        } catch (err) {
            console.error('Failed to stop recording', err);
            setInterimTranscript('Error processing');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const toggleRecording = useCallback(async () => {
        if (isRecording) {
            await stopListening();
        } else {
            setFinalTranscript('');
            setInterimTranscript('');
            await startListening();
        }
    }, [isRecording]);

    return {
        isRecording,
        finalTranscript,
        interimTranscript,
        toggleRecording,
        startRecording: startListening,
        stopRecording: stopListening,
    };
};
