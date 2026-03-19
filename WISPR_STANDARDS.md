# WISPR STANDARDS - Elite Development & Design

This document outlines the strict standards for building the Wispr Flow clone. Every line of code and every pixel must adhere to these rules.

## Design Philosophy (Top 0.1% Designer)
- **Aesthetic**: Premium, minimalist, "Notion-meets-Apple". Use glassmorphism (subtle blurs), high-quality typography (Inter/Outfit), and harmonious colors.
- **Micro-interactions**: Use Reanimated 3 for every state transition. Squishy buttons, subtle haptics, and smooth layout animations are mandatory.
- **Icons**: NO EMOJIS in the production UI. Use `@expo/vector-icons` (Ionicons/MaterialCommunityIcons).
- **Floating Bubble**: The mic bubble must feel alive. Pulsate during recording, snap to edges when dragged, and provide clear visual feedback.
- **Dark Mode**: Default to a deep, premium dark mode (e.g., `#0A0A0A` background with `#1A1A1A` cards).

## AI Engineering (Top 0.1% Engineer)
- **Latency**: Optimize for <300ms transcription latency. Stream raw PCM chunks immediately.
- **Accuracy**: Leverage Deepgram Nova-3. Use `smart_format`, `filler_words=false`, and `dictation=true` to offload processing to the edge.
- **Post-processing**: Implement client-side regex for shortcuts (@sig, @todo). Tone selection must be implemented using Deepgram's `prompt` parameter or a tiny, efficient LLM pass.
- **Reliability**: Implement a robust WebSocket heartbeat and auto-reconnection logic.
- **Privacy**: Never store audio locally longer than necessary. Encrypt any cached transcripts.

## Implementation Workflow
1.  **Strict Planning**: Every feature must be documented in `implementation_plan.md` and `task.md` before execution.
2.  **Atomic Commits**: (Instructional) Keep logic separate from UI. Services handle data, hooks handle state, components handle rendering.
3.  **Verification**: Test every MVP use case systematically.

## Android Specifics
- **Overlay Permissions**: Handle "SYSTEM_ALERT_WINDOW" gracefully for the floating bubble.
- **Haptics**: Use `expo-haptics` for tactile feedback on start/stop/copy.
- **Clipboard**: Ensure `expo-clipboard` is used for the "Ready to paste!" workflow.
