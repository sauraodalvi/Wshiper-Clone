import React, { useState, useEffect } from 'react';
import {
    StyleSheet, Text, View, ScrollView,
    TouchableOpacity, TextInput, Alert, Switch,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getDictionary, saveDictionary, getShortcuts, saveShortcuts, clearHistory } from '../utils/storage';
import { Shortcut } from '../utils/shortcuts';

interface Props { onBack: () => void; }

export const SettingsScreen: React.FC<Props> = ({ onBack }) => {
    const insets = useSafeAreaInsets();

    const [dictionary, setDictionary] = useState<string[]>([]);
    const [shortcuts, setShortcuts] = useState<Shortcut[]>([]);

    // Add flows
    const [newWord, setNewWord] = useState('');
    const [newTrigger, setNewTrigger] = useState('');
    const [newExpansion, setNewExpansion] = useState('');

    useEffect(() => {
        (async () => {
            const [d, s] = await Promise.all([getDictionary(), getShortcuts()]);
            setDictionary(d);
            setShortcuts(s);
        })();
    }, []);

    // ─── Dictionary ───────────────────────────────────────────────────────────

    const addWord = async () => {
        const word = newWord.trim();
        if (!word) return;
        const updated = [...dictionary.filter(w => w.toLowerCase() !== word.toLowerCase()), word];
        setDictionary(updated);
        await saveDictionary(updated);
        setNewWord('');
    };

    const removeWord = async (word: string) => {
        const updated = dictionary.filter(w => w !== word);
        setDictionary(updated);
        await saveDictionary(updated);
    };

    // ─── Shortcuts/Snippets ───────────────────────────────────────────────────

    const addShortcut = async () => {
        const trigger = newTrigger.trim();
        const expansion = newExpansion.trim();
        if (!trigger || !expansion) {
            Alert.alert('Missing fields', 'Both trigger and expansion are required.');
            return;
        }
        const updated = [...shortcuts.filter(s => s.trigger.toLowerCase() !== trigger.toLowerCase()), { trigger, expansion }];
        setShortcuts(updated);
        await saveShortcuts(updated);
        setNewTrigger('');
        setNewExpansion('');
    };

    const removeShortcut = async (trigger: string) => {
        const updated = shortcuts.filter(s => s.trigger !== trigger);
        setShortcuts(updated);
        await saveShortcuts(updated);
    };

    const handleClearHistory = () => {
        Alert.alert('Clear History', 'This will delete all saved dictations.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', style: 'destructive', onPress: async () => { await clearHistory(); Alert.alert('Cleared'); } },
        ]);
    };

    return (
        <View style={[styles.container, { paddingBottom: insets.bottom }]}>
            {/* Header */}
            <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
                <TouchableOpacity onPress={onBack} style={styles.backBtn}>
                    <Ionicons name="chevron-back" size={22} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.title}>Settings</Text>
                <View style={{ width: 44 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                {/* ── Personal Dictionary ── */}
                <Text style={styles.sectionLabel}>Personal Dictionary</Text>
                <Text style={styles.sectionSub}>Names, brands, jargon — always capitalized correctly.</Text>
                <View style={styles.card}>
                    {/* Add row */}
                    <View style={styles.addRow}>
                        <TextInput
                            style={styles.input}
                            value={newWord}
                            onChangeText={setNewWord}
                            placeholder="e.g. SaaStr, Viktor"
                            placeholderTextColor="#333"
                            autoCapitalize="words"
                            returnKeyType="done"
                            onSubmitEditing={addWord}
                        />
                        <TouchableOpacity style={styles.addBtn} onPress={addWord}>
                            <Ionicons name="add" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {dictionary.length === 0 ? (
                        <Text style={styles.emptyList}>No words yet</Text>
                    ) : (
                        <View style={styles.chipWrap}>
                            {dictionary.map(word => (
                                <TouchableOpacity
                                    key={word}
                                    style={styles.wordChip}
                                    onPress={() => removeWord(word)}
                                >
                                    <Text style={styles.wordChipText}>{word}</Text>
                                    <Ionicons name="close" size={12} color="#8E8E93" style={{ marginLeft: 4 }} />
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                {/* ── Voice Snippets ── */}
                <Text style={styles.sectionLabel}>Voice Snippets</Text>
                <Text style={styles.sectionSub}>Say the trigger word and it auto-expands.</Text>
                <View style={styles.card}>
                    <TextInput
                        style={[styles.input, { marginBottom: 8 }]}
                        value={newTrigger}
                        onChangeText={setNewTrigger}
                        placeholder="Trigger (e.g. Signature)"
                        placeholderTextColor="#333"
                    />
                    <View style={styles.addRow}>
                        <TextInput
                            style={[styles.input, { flex: 1 }]}
                            value={newExpansion}
                            onChangeText={setNewExpansion}
                            placeholder="Expansion text…"
                            placeholderTextColor="#333"
                            multiline
                        />
                        <TouchableOpacity style={styles.addBtn} onPress={addShortcut}>
                            <Ionicons name="add" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {shortcuts.length === 0 ? (
                        <Text style={styles.emptyList}>No snippets yet</Text>
                    ) : (
                        shortcuts.map((s, i) => (
                            <View key={i} style={[styles.snippetRow, i === shortcuts.length - 1 && styles.noBorder]}>
                                <View style={styles.snippetInfo}>
                                    <Text style={styles.triggerText}>{s.trigger}</Text>
                                    <Text style={styles.expansionText} numberOfLines={2}>{s.expansion}</Text>
                                </View>
                                <TouchableOpacity onPress={() => removeShortcut(s.trigger)}>
                                    <Ionicons name="trash-outline" size={16} color="#FF453A" />
                                </TouchableOpacity>
                            </View>
                        ))
                    )}
                </View>

                {/* ── Danger Zone ── */}
                <Text style={styles.sectionLabel}>Data</Text>
                <View style={styles.card}>
                    <TouchableOpacity style={styles.dangerRow} onPress={handleClearHistory}>
                        <View>
                            <Text style={styles.dangerTitle}>Clear Dictation History</Text>
                            <Text style={styles.dangerSub}>Permanently delete all saved recordings</Text>
                        </View>
                        <Ionicons name="trash-outline" size={18} color="#FF453A" />
                    </TouchableOpacity>
                </View>

                {/* About */}
                <Text style={styles.about}>
                    Whispr · Deepgram Nova-3 + Groq Llama-3.3 · Made with ✦
                </Text>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#080808' },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 12 },
    backBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'flex-start' },
    title: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },

    scroll: { paddingHorizontal: 18, paddingBottom: 60 },

    sectionLabel: { fontSize: 11, fontWeight: '700', color: '#555', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 24, marginBottom: 4 },
    sectionSub: { fontSize: 12, color: '#333', marginBottom: 10 },

    card: { backgroundColor: '#111', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#1C1C1C' },

    addRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
    input: { flex: 1, backgroundColor: '#0A0A0A', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, color: '#FFFFFF', fontSize: 14, borderWidth: 1, borderColor: '#1C1C1C' },
    addBtn: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#A78BFA', justifyContent: 'center', alignItems: 'center' },

    chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    wordChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C1C1C', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
    wordChipText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },

    emptyList: { color: '#333', fontSize: 13, textAlign: 'center', paddingVertical: 12 },

    snippetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#1C1C1C', gap: 10 },
    noBorder: { borderBottomWidth: 0 },
    snippetInfo: { flex: 1 },
    triggerText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
    expansionText: { color: '#444', fontSize: 12, marginTop: 2, lineHeight: 16 },

    dangerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
    dangerTitle: { color: '#FF453A', fontSize: 15, fontWeight: '600' },
    dangerSub: { color: '#555', fontSize: 12, marginTop: 2 },

    about: { textAlign: 'center', color: '#222', fontSize: 11, marginTop: 32, marginBottom: 8 },
});
