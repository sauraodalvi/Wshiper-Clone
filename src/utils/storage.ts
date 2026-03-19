import AsyncStorage from '@react-native-async-storage/async-storage';
import { TranscriptionRecord } from '../services/DeepgramService';
import { Shortcut, DEFAULT_SHORTCUTS } from './shortcuts';

const HISTORY_KEY = '@whispr_history';
const SHORTCUTS_KEY = '@whispr_shortcuts';
const DICTIONARY_KEY = '@whispr_dictionary';

// ─── History ────────────────────────────────────────────────────────────────

export const saveTranscription = async (rawText: string, processedText: string, context: string = 'default') => {
    try {
        const history = await getHistory();
        const newRecord: TranscriptionRecord = {
            id: Date.now().toString(),
            rawText,
            processedText,
            tone: context,
            timestamp: Date.now(),
        };
        const updated = [newRecord, ...history].slice(0, 50);
        await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
        return newRecord;
    } catch (e) { console.error('Failed to save transcription', e); }
};

export const getHistory = async (): Promise<TranscriptionRecord[]> => {
    try {
        const v = await AsyncStorage.getItem(HISTORY_KEY);
        return v ? JSON.parse(v) : [];
    } catch (e) { return []; }
};

export const clearHistory = async () => {
    try { await AsyncStorage.removeItem(HISTORY_KEY); }
    catch (e) { console.error('Failed to clear history', e); }
};

// ─── Shortcuts / Snippets ────────────────────────────────────────────────────

export const getShortcuts = async (): Promise<Shortcut[]> => {
    try {
        const v = await AsyncStorage.getItem(SHORTCUTS_KEY);
        return v ? JSON.parse(v) : DEFAULT_SHORTCUTS;
    } catch (e) { return DEFAULT_SHORTCUTS; }
};

export const saveShortcuts = async (shortcuts: Shortcut[]) => {
    try { await AsyncStorage.setItem(SHORTCUTS_KEY, JSON.stringify(shortcuts)); }
    catch (e) { console.error('Failed to save shortcuts', e); }
};

// ─── Personal Dictionary ─────────────────────────────────────────────────────

export const getDictionary = async (): Promise<string[]> => {
    try {
        const v = await AsyncStorage.getItem(DICTIONARY_KEY);
        return v ? JSON.parse(v) : ['Cheyene', 'Viktor', 'SaaStr'];
    } catch (e) { return []; }
};

export const saveDictionary = async (words: string[]) => {
    try { await AsyncStorage.setItem(DICTIONARY_KEY, JSON.stringify(words)); }
    catch (e) { console.error('Failed to save dictionary', e); }
};
