# Wispr Clone (WhisperFlow Clone)

A high-performance, polished clone of **WhisperFlow**, built from scratch in **4 hours** during a live technical interview. 

This application leverages **Deepgram's Nova-3** for state-of-the-art speech-to-text and **Google Gemini** for intelligent post-processing, all wrapped in a smooth **Expo (React Native)** mobile experience.

## 📺 Video Demo
[Watch the implementation journey and demo here](https://drive.google.com/file/d/1upvunIS98KtaKs7h848VN-F_B1tqrqDc/view)

## 🚀 Key Features
- **Real-time Streaming Transcriptions**: Low-latency dictation using Deepgram WebSockets.
- **Smart Post-Processing**: Automated formatting and tone adjustment via Gemini AI.
- **Audio File Processing**: Support for transcribing existing audio recordings.
- **Dynamic UI/UX**: Premium animations with `react-native-reanimated` and haptic feedback.
- **Cross-Platform**: Built with Expo to target iOS and Android with a single codebase.

## 🛠️ Tech Stack
- **Framework**: [Expo](https://expo.dev/) (React Native + TypeScript)
- **STT Engine**: [Deepgram Nova-3](https://deepgram.com/)
- **LLM Engine**: [Google Gemini 1.5 Pro](https://ai.google.dev/)
- **Animations**: [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/) & [Lottie](https://airbnb.io/lottie/)
- **Haptics**: [Expo Haptics](https://docs.expo.dev/versions/latest/sdk/haptics/)

## 📐 System Architecture

```mermaid
graph TD
    A[User Voice/Audio] --> B[Expo AV Recorder]
    B --> C{Processing Path}
    C -->|Real-time| D[Deepgram WebSocket]
    C -->|File-based| E[Deepgram Listen API]
    D --> F[Raw Transcription]
    E --> F
    F --> G[Gemini AI Service]
    G --> H[Final Polished Text]
    H --> I[UI Display & Clipboard]
```

## ⚙️ How It Works

### 1. Audio Capture
Utilizes `expo-av` to capture high-quality linear16 audio data. For real-time mode, chunks are streamed directly to Deepgram.

### 2. Deepgram Nova-3
We use Nova-3, Deepgram's fastest and most accurate model, to convert audio to text in milliseconds. It handles punctuation, smart formatting, and filler word removal.

### 3. Gemini Post-Processing
Raw transcripts are sent to Gemini to:
- Correct medical or technical jargon.
- Adjust the tone (Professional, Casual, etc.).
- Convert shorthand into polished paragraphs.

## 🔧 Setup & Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/sauraodalvi/Wshiper-Clone.git
   cd Wispr-Clone
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root:
   ```env
   EXPO_PUBLIC_DEEPGRAM_API_KEY=your_deepgram_key
   EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_key
   ```

4. **Run the App**:
   ```bash
   npx expo start
   ```

---
*Built with ❤️ in 4 hours for a Live Technical Interview.*
