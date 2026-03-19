import React from 'react';
import {
    StyleSheet,
    Text,
    View,
    Modal,
    TouchableOpacity,
    ScrollView,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TranscriptionRecord } from '../services/DeepgramService';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Props {
    visible: boolean;
    record: TranscriptionRecord | null;
    onClose: () => void;
    onToast: (msg: string) => void;
}

export const DictationDetailModal: React.FC<Props> = ({ visible, record, onClose, onToast }) => {
    if (!record) return null;

    const copyToClipboard = async (text: string, label: string) => {
        await Clipboard.setStringAsync(text);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onToast(`Copied ${label} to clipboard!`);
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.headerSubtitle}>Dictation Detail</Text>
                            <Text style={styles.headerTitle}>
                                {new Date(record.timestamp).toLocaleDateString()} {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                        </View>
                        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                            <Ionicons name="close" size={24} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
                        {/* Processed Outcome */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <View style={styles.labelContainer}>
                                    <Ionicons name="sparkles" size={16} color="#007AFF" />
                                    <Text style={styles.sectionLabel}>AI RESULT</Text>
                                </View>
                                <TouchableOpacity onPress={() => copyToClipboard(record?.processedText || (record as any)?.text || "", 'AI Result')}>
                                    <Ionicons name="copy-outline" size={20} color="#007AFF" />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.processedCard}>
                                <Text style={styles.processedText}>{record?.processedText || (record as any)?.text || "No content"}</Text>
                            </View>
                        </View>

                        {/* Transformation Arrow */}
                        <View style={styles.divider}>
                            <Ionicons name="arrow-up" size={20} color="#3A3A3C" />
                            <Text style={styles.dividerText}>Transformation</Text>
                            <Ionicons name="arrow-up" size={20} color="#3A3A3C" />
                        </View>

                        {/* Raw Transcription */}
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <View style={styles.labelContainer}>
                                    <Ionicons name="mic-outline" size={16} color="#8E8E93" />
                                    <Text style={[styles.sectionLabel, { color: '#8E8E93' }]}>RAW DICTATION</Text>
                                </View>
                                <TouchableOpacity onPress={() => copyToClipboard(record?.rawText || (record as any)?.text || "", 'Raw Text')}>
                                    <Ionicons name="copy-outline" size={20} color="#8E8E93" />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.rawCard}>
                                <Text style={styles.rawText}>{record?.rawText || (record as any)?.text || "Original text unavailable"}</Text>
                            </View>
                        </View>
                    </ScrollView>

                    {/* Footer Actions */}
                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.primaryButton} onPress={() => copyToClipboard(record?.processedText || (record as any)?.text || "", 'AI Result')}>
                            <Text style={styles.primaryButtonText}>Copy AI Result</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#1C1C1E',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        height: SCREEN_HEIGHT * 0.85,
        paddingTop: 24,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        marginBottom: 24,
    },
    headerSubtitle: {
        color: '#8E8E93',
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    headerTitle: {
        color: '#FFFFFF',
        fontSize: 20,
        fontWeight: '700',
        marginTop: 4,
    },
    closeButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#2C2C2E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollBody: {
        flex: 1,
        paddingHorizontal: 24,
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sectionLabel: {
        color: '#007AFF',
        fontSize: 12,
        fontWeight: '700',
        marginLeft: 8,
        letterSpacing: 0.5,
    },
    processedCard: {
        backgroundColor: '#2C2C2E',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(0, 122, 255, 0.2)',
    },
    processedText: {
        color: '#FFFFFF',
        fontSize: 18,
        lineHeight: 26,
        fontWeight: '500',
    },
    rawCard: {
        backgroundColor: '#141414',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
    },
    rawText: {
        color: '#8E8E93',
        fontSize: 15,
        lineHeight: 22,
        fontStyle: 'italic',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 16,
    },
    dividerText: {
        color: '#3A3A3C',
        fontSize: 12,
        fontWeight: '700',
        marginHorizontal: 12,
        textTransform: 'uppercase',
    },
    footer: {
        padding: 24,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderTopColor: '#2C2C2E',
    },
    primaryButton: {
        backgroundColor: '#007AFF',
        borderRadius: 16,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '700',
    },
});
