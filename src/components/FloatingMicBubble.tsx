import React, { useEffect } from 'react';
import { StyleSheet, Pressable, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withRepeat,
    withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { useHaptic } from '../hooks/useHaptic';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BUBBLE_SIZE = 70;
const PADDING = 20;

interface Props {
    isRecording: boolean;
    onPress: () => void;
}

export const FloatingMicBubble: React.FC<Props> = ({ isRecording, onPress }) => {
    const haptic = useHaptic();

    const translateX = useSharedValue(SCREEN_WIDTH - BUBBLE_SIZE - PADDING);
    const translateY = useSharedValue(SCREEN_HEIGHT - BUBBLE_SIZE - 100);
    const scale = useSharedValue(1);
    const context = useSharedValue({ x: 0, y: 0 });

    // Pulsating animation during recording
    useEffect(() => {
        if (isRecording) {
            scale.value = withRepeat(
                withTiming(1.2, { duration: 800 }),
                -1,
                true
            );
        } else {
            scale.value = withSpring(1);
        }
    }, [isRecording, scale]);

    const panGesture = Gesture.Pan()
        .onStart(() => {
            context.value = { x: translateX.value, y: translateY.value };
        })
        .onUpdate((event) => {
            translateX.value = context.value.x + event.translationX;
            translateY.value = context.value.y + event.translationY;
        })
        .onEnd(() => {
            // Snap to nearest side
            const snapX = translateX.value > (SCREEN_WIDTH / 2) - (BUBBLE_SIZE / 2)
                ? SCREEN_WIDTH - BUBBLE_SIZE - PADDING
                : PADDING;
            translateX.value = withSpring(snapX);

            // Keep within vertical bounds
            if (translateY.value < PADDING) {
                translateY.value = withSpring(PADDING);
            } else if (translateY.value > SCREEN_HEIGHT - BUBBLE_SIZE - 50) {
                translateY.value = withSpring(SCREEN_HEIGHT - BUBBLE_SIZE - 50);
            }
        });

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: scale.value },
        ],
        backgroundColor: isRecording ? '#FF3B30' : 'rgba(30, 30, 30, 0.85)',
    }));

    const handlePress = () => {
        haptic.medium();
        onPress();
    };

    return (
        <GestureDetector gesture={panGesture}>
            <Animated.View style={[styles.bubble, animatedStyle]}>
                <Pressable onPress={handlePress} style={styles.pressable}>
                    <Ionicons
                        name={isRecording ? "stop" : "mic"}
                        size={32}
                        color="#FFFFFF"
                    />
                </Pressable>
            </Animated.View>
        </GestureDetector>
    );
};

const styles = StyleSheet.create({
    bubble: {
        position: 'absolute',
        width: BUBBLE_SIZE,
        height: BUBBLE_SIZE,
        borderRadius: BUBBLE_SIZE / 2,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
        // Premium Glassmorphism
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.44,
        shadowRadius: 10.32,
        elevation: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
    },
    pressable: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
