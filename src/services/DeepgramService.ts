import { CONFIG } from '../config';

export interface TranscriptionRecord {
    id: string;
    rawText: string;
    processedText: string;
    tone: string;
    timestamp: number;
}

export type DictationState = 'idle' | 'connecting' | 'recording' | 'processing' | 'error';

export interface DeepgramResult {
    is_final: boolean;
    channel: {
        alternatives: Array<{
            transcript: string;
            confidence: number;
        }>;
    };
}

// Service to handle Deepgram WebSocket and Audio streaming
class DeepgramService {
    private socket: WebSocket | null = null;
    private apiKey: string = CONFIG.DEEPGRAM_API_KEY;

    async connect(onTranscript: (result: DeepgramResult) => void, onError: (error: any) => void): Promise<WebSocket> {
        return new Promise((resolve, reject) => {
            if (!this.apiKey || this.apiKey.includes('YOUR_DEEPGRAM_API_KEY')) {
                reject(new Error('Missing Deepgram API Key. Please ensure EXPO_PUBLIC_DEEPGRAM_API_KEY is set in .env'));
                return;
            }

            const params = new URLSearchParams({
                model: 'nova-3',
                smart_format: 'true',
                punctuate: 'true',
                filler_words: 'false',
                dictation: 'true',
                interim_results: 'true',
                encoding: 'linear16',
                sample_rate: '16000',
                channels: '1',
                keyterm: 'Cheyene,SaaStr,Viktor', // Nova-3 uses keyterm, not keywords
            });

            const url = `wss://api.deepgram.com/v1/listen?${params.toString()}`;

            this.socket = new WebSocket(url, ['token', this.apiKey]);

            this.socket.onopen = () => {
                console.log('[Deepgram] WebSocket Connected');
                resolve(this.socket!);
            };

            this.socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.channel) {
                        onTranscript(data);
                    }
                } catch (e) {
                    console.error('[Deepgram] Error parsing message', e);
                }
            };

            this.socket.onerror = (error) => {
                console.error('[Deepgram] WebSocket Error', error);
                onError(error);
                reject(error);
            };

            this.socket.onclose = () => {
                console.log('[Deepgram] WebSocket Closed');
                this.socket = null;
            };
        });
    }

    send(data: ArrayBuffer | Blob): void {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(data);
        }
    }

    disconnect(): void {
        if (this.socket) {
            this.socket.close();
            this.socket = null;
        }
    }

    async transcribeAudioFile(uri: string): Promise<string> {
        if (!this.apiKey || this.apiKey.includes('YOUR_DEEPGRAM_API_KEY')) {
            throw new Error('Missing Deepgram API Key');
        }

        const fileData = await fetch(uri).then(r => r.blob());

        const params = new URLSearchParams({
            model: 'nova-3',
            smart_format: 'true',
            filler_words: 'false',
            punctuate: 'true',
            keyterm: 'Cheyene,SaaStr,Viktor',
        });

        console.log('[Deepgram] Sending audio for transcription...', uri);
        const response = await fetch(`https://api.deepgram.com/v1/listen?${params.toString()}`, {
            method: 'POST',
            headers: {
                'Authorization': `Token ${this.apiKey}`,
                'Content-Type': uri.endsWith('.wav') ? 'audio/wav' : 'audio/m4a',
            },
            body: fileData,
        });

        const json = await response.json();
        console.log('[Deepgram] Response:', JSON.stringify(json));
        return json.results?.channels[0]?.alternatives[0]?.transcript || '';
    }
}

export const deepgramService = new DeepgramService();
