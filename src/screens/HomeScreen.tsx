import React, { useState, useEffect, useRef } from 'react';
import {
    StyleSheet, Text, View, ScrollView,
    TouchableOpacity, StatusBar, Animated, Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDictation } from '../hooks/useDictation';
import { FloatingMicBubble } from '../components/FloatingMicBubble';
import { TranscriptionToast } from '../components/TranscriptionToast';
import { getHistory, saveTranscription, getDictionary, getShortcuts } from '../utils/storage';
import { expandShortcuts } from '../utils/shortcuts';
import { TranscriptionRecord } from '../services/DeepgramService';
import { GeminiService } from '../services/GeminiService';
import { DictationDetailModal } from '../components/DictationDetailModal';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

type Context = 'default' | 'email' | 'slack';

interface Props { onNavigateSettings: () => void; }

const CONTEXTS: { id: Context; label: string; icon: string; desc: string }[] = [
    { id: 'default', label: 'Default', icon: 'sparkles-outline', desc: 'Natural & clear' },
    { id: 'email', label: 'Email', icon: 'mail-outline', desc: 'Formal & polished' },
    { id: 'slack', label: 'Slack', icon: 'chatbubble-outline', desc: 'Casual & punchy' },
];

export const HomeScreen: React.FC<Props> = ({ onNavigateSettings }) => {
    const insets = useSafeAreaInsets();
    const { isRecording, finalTranscript, interimTranscript, toggleRecording } = useDictation();

    const [selectedContext, setSelectedContext] = useState<Context>('default');
    const [history, setHistory] = useState<TranscriptionRecord[]>([]);
    const [showToast, setShowToast] = useState(false);
    const [isProcessingAI, setIsProcessingAI] = useState(false);
    const [lastResult, setLastResult] = useState<{ raw: string; processed: string } | null>(null);
    const [selectedRecord, setSelectedRecord] = useState<TranscriptionRecord | null>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);

    // Pulsing animation for mic recording state
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const dotAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (isRecording) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, { toValue: 1.08, duration: 800, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
                    Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
                ])
            ).start();
        } else {
            pulseAnim.stopAnimation();
            pulseAnim.setValue(1);
        }
    }, [isRecording]);

    useEffect(() => {
        if (isProcessingAI) {
            Animated.loop(
                Animated.timing(dotAnim, { toValue: 1, duration: 1200, useNativeDriver: false })
            ).start();
        } else {
            dotAnim.stopAnimation();
            dotAnim.setValue(0);
        }
    }, [isProcessingAI]);

    useEffect(() => { loadHistory(); }, []);

    useEffect(() => {
        if (finalTranscript && !isRecording) {
            handleNewTranscript(finalTranscript);
        }
    }, [finalTranscript, isRecording]);

    const handleNewTranscript = async (text: string) => {
        if (!text?.trim()) return;
        setIsProcessingAI(true);
        setLastResult(null);
        try {
            // Load user's personal dictionary + shortcuts from storage
            const [dictionary, shortcuts] = await Promise.all([getDictionary(), getShortcuts()]);

            // Expand shortcuts before sending to AI
            const expanded = expandShortcuts(text, shortcuts);

            const contextLabel = selectedContext === 'email'
                ? 'Email professional'
                : selectedContext === 'slack'
                    ? 'Slack DM casual'
                    : 'default';

            const processed = await GeminiService.processText(expanded, contextLabel, dictionary);

            setLastResult({ raw: text, processed });
            await saveTranscription(text, processed, selectedContext);
            await loadHistory();

            setShowToast(true);
            await Clipboard.setStringAsync(processed);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (err) {
            console.error('[Home] AI Processing failed', err);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } finally {
            setIsProcessingAI(false);
        }
    };

    const loadHistory = async () => {
        const data = await getHistory();
        setHistory(data);
    };

    const ctxColor = (ctx: Context) =>
        ctx === 'email' ? '#007AFF' : ctx === 'slack' ? '#4CAF50' : '#A78BFA';

    const activeCtx = CONTEXTS.find(c => c.id === selectedContext)!;

    return (
        <View style={[styles.container, { paddingBottom: insets.bottom }]}>
            <StatusBar barStyle="light-content" />

            {/* ── Header ── */}
            <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
                <View>
                    <Text style={styles.wordmark}>Whispr</Text>
                    <Text style={styles.tagline}>Voice · Polished · Instant</Text>
                </View>
                <TouchableOpacity style={styles.settingsBtn} onPress={onNavigateSettings}>
                    <Ionicons name="settings-outline" size={20} color="#8E8E93" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

                {/* ── Context Toggle ── */}
                <View style={styles.contextCard}>
                    <Text style={styles.contextLabel}>Tone</Text>
                    <View style={styles.contextRow}>
                        {CONTEXTS.map(ctx => {
                            const active = selectedContext === ctx.id;
                            const color = ctxColor(ctx.id);
                            return (
                                <TouchableOpacity
                                    key={ctx.id}
                                    style={[styles.contextPill, active && { backgroundColor: color + '22', borderColor: color }]}
                                    onPress={() => { setSelectedContext(ctx.id); Haptics.selectionAsync(); }}
                                    activeOpacity={0.7}
                                >
                                    <Ionicons name={ctx.icon as any} size={14} color={active ? color : '#555'} />
                                    <Text style={[styles.contextPillText, active && { color }]}>{ctx.label}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                    <Text style={styles.contextDesc}>{activeCtx.desc}</Text>
                </View>

                {/* ── Live Card ── */}
                <Animated.View style={[styles.liveCard, isRecording && { transform: [{ scale: pulseAnim }] }]}>
                    {isRecording ? (
                        <View style={styles.listeningRow}>
                            <View style={styles.recDot} />
                            <Text style={styles.listeningText}>Listening…</Text>
                        </View>
                    ) : isProcessingAI ? (
                        <View style={styles.processingRow}>
                            <Ionicons name="sparkles" size={18} color={ctxColor(selectedContext)} style={{ marginRight: 10 }} />
                            <Text style={[styles.processingText, { color: ctxColor(selectedContext) }]}>
                                Polishing with AI…
                            </Text>
                        </View>
                    ) : interimTranscript ? (
                        <View style={styles.processingRow}>
                            <Ionicons name="mic" size={16} color="#555" style={{ marginRight: 10 }} />
                            <Text style={styles.interimText}>{interimTranscript}</Text>
                        </View>
                    ) : lastResult ? (
                        <View>
                            <View style={styles.rawRow}>
                                <Ionicons name="mic" size={11} color="#444" />
                                <Text style={styles.rawText} numberOfLines={2}>{lastResult.raw}</Text>
                            </View>
                            <Text style={styles.resultText}>{lastResult.processed}</Text>
                            <View style={styles.resultFooter}>
                                <View style={[styles.contextBadge, { backgroundColor: ctxColor(selectedContext) + '22' }]}>
                                    <Text style={[styles.contextBadgeText, { color: ctxColor(selectedContext) }]}>
                                        {activeCtx.label}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.copyBtn}
                                    onPress={async () => {
                                        await Clipboard.setStringAsync(lastResult.processed);
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                        setShowToast(true);
                                    }}
                                >
                                    <Ionicons name="copy-outline" size={14} color="#8E8E93" />
                                    <Text style={styles.copyBtnText}>Copy again</Text>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={() => setLastResult(null)}>
                                    <Text style={styles.clearText}>Clear</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyIcon}>🎙</Text>
                            <Text style={styles.emptyTitle}>Ready to listen</Text>
                            <Text style={styles.emptyBody}>Tap the mic. Speak naturally.{'\n'}Whispr handles the rest.</Text>
                        </View>
                    )}
                </Animated.View>

                {/* ── Tips ── */}
                {!lastResult && !isRecording && !isProcessingAI && (
                    <View style={styles.tipsRow}>
                        {[
                            { icon: '•', text: 'Say "new bullet" to start a list' },
                            { icon: '✉', text: 'Switch tone above before recording' },
                            { icon: '📚', text: 'Add custom words in Settings' },
                        ].map((tip, i) => (
                            <View key={i} style={styles.tipChip}>
                                <Text style={styles.tipIcon}>{tip.icon}</Text>
                                <Text style={styles.tipText}>{tip.text}</Text>
                            </View>
                        ))}
                    </View>
                )}

                {/* ── History ── */}
                {history.length > 0 && (
                    <View style={styles.historySection}>
                        <Text style={styles.sectionTitle}>Recent</Text>
                        {history.slice(0, 8).map((item) => {
                            const ctx = item.tone as Context;
                            const color = ctxColor(ctx);
                            return (
                                <TouchableOpacity
                                    key={item.id}
                                    style={styles.historyItem}
                                    onPress={() => { setSelectedRecord(item); setIsModalVisible(true); }}
                                    activeOpacity={0.7}
                                >
                                    <View style={[styles.historyDot, { backgroundColor: color + '33' }]}>
                                        <View style={[styles.historyDotInner, { backgroundColor: color }]} />
                                    </View>
                                    <View style={styles.historyContent}>
                                        <Text style={styles.historyText} numberOfLines={2}>
                                            {item.processedText || item.rawText}
                                        </Text>
                                        <Text style={styles.historyTime}>
                                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            {' · '}{item.tone || 'default'}
                                        </Text>
                                    </View>
                                    <Ionicons name="chevron-forward" size={14} color="#333" />
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                )}

            </ScrollView>

            <FloatingMicBubble isRecording={isRecording} onPress={toggleRecording} />
            <TranscriptionToast visible={showToast} message="✨ AI text copied" onHide={() => setShowToast(false)} />
            <DictationDetailModal
                visible={isModalVisible}
                record={selectedRecord}
                onClose={() => setIsModalVisible(false)}
                onToast={() => setShowToast(true)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#080808' },

    // Header
    header: { paddingHorizontal: 22, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    wordmark: { fontSize: 32, fontWeight: '800', color: '#FFFFFF', letterSpacing: -1 },
    tagline: { fontSize: 11, color: '#444', fontWeight: '500', letterSpacing: 0.5, marginTop: 1 },
    settingsBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#161616', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#222', marginTop: 4 },

    scroll: { paddingHorizontal: 18, paddingBottom: 130 },

    // Context Toggle
    contextCard: { backgroundColor: '#111', borderRadius: 18, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: '#1C1C1C' },
    contextLabel: { fontSize: 11, fontWeight: '600', color: '#444', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 10 },
    contextRow: { flexDirection: 'row', gap: 8 },
    contextPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 7, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: '#222', backgroundColor: '#111' },
    contextPillText: { fontSize: 13, fontWeight: '600', color: '#444' },
    contextDesc: { fontSize: 12, color: '#333', marginTop: 10 },

    // Live Card
    liveCard: { backgroundColor: '#111', borderRadius: 22, padding: 22, minHeight: 180, borderWidth: 1, borderColor: '#1C1C1C', marginBottom: 14, justifyContent: 'center' },

    listeningRow: { flexDirection: 'row', alignItems: 'center' },
    recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF3B30', marginRight: 10 },
    listeningText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },

    processingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 24 },
    processingText: { fontSize: 16, fontWeight: '600' },
    interimText: { color: '#555', fontSize: 15 },

    rawRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12, gap: 6 },
    rawText: { color: '#333', fontSize: 12, flex: 1, fontStyle: 'italic', lineHeight: 17 },
    resultText: { color: '#FFFFFF', fontSize: 17, lineHeight: 26, fontWeight: '500' },

    resultFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 8 },
    contextBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    contextBadgeText: { fontSize: 11, fontWeight: '700' },
    copyBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    copyBtnText: { color: '#8E8E93', fontSize: 12 },
    clearText: { color: '#333', fontSize: 12, marginLeft: 'auto' as any },

    // Empty state
    emptyState: { alignItems: 'center', paddingVertical: 24 },
    emptyIcon: { fontSize: 36, marginBottom: 12 },
    emptyTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '700', marginBottom: 6 },
    emptyBody: { color: '#444', fontSize: 14, lineHeight: 20, textAlign: 'center' },

    // Tips
    tipsRow: { gap: 8, marginBottom: 16 },
    tipChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0F0F0F', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 9, borderWidth: 1, borderColor: '#1C1C1C', gap: 8 },
    tipIcon: { fontSize: 13, color: '#444' },
    tipText: { color: '#333', fontSize: 12, flex: 1 },

    // History
    historySection: { marginTop: 4 },
    sectionTitle: { fontSize: 13, fontWeight: '600', color: '#333', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 10 },
    historyItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0F0F0F', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#161616', gap: 12 },
    historyDot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    historyDotInner: { width: 8, height: 8, borderRadius: 4 },
    historyContent: { flex: 1 },
    historyText: { color: '#C0C0C0', fontSize: 14, lineHeight: 19, fontWeight: '500' },
    historyTime: { color: '#333', fontSize: 11, marginTop: 3 },
});
