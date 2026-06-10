import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { Audio } from "expo-av";
import { router } from "expo-router";
import { useColors } from "@/hooks/useColors";

type Phase = "idle" | "recording" | "processing" | "speaking";
type Message = { role: "user" | "assistant"; content: string };
type ProcessingStep = "thinking" | "synthesizing";

const API_BASE = `https://${process.env.EXPO_PUBLIC_DOMAIN ?? ""}`;
const MAX_HISTORY = 20;

const PHASE_LABEL: Record<Phase, string> = {
  idle: "Hold to speak",
  recording: "Listening…",
  processing: "",
  speaking: "AI is speaking",
};

const STEP_LABEL: Record<ProcessingStep, string> = {
  thinking: "Thinking…",
  synthesizing: "Generating voice…",
};

type SpeechMod = {
  ExpoSpeechRecognitionModule: {
    start: (opts: object) => void;
    stop: () => void;
    requestPermissionsAsync: () => Promise<{ granted: boolean }>;
  };
  useSpeechRecognitionEvent: (event: string, handler: (e: any) => void) => void;
};

let _speechMod: SpeechMod | null = null;
try {
  _speechMod = require("expo-speech-recognition") as SpeechMod;
} catch {}

const SpeechModule = _speechMod?.ExpoSpeechRecognitionModule ?? null;
function useNoopEvent(_event: string, _handler: (e: any) => void) {}
const useSpeechRecognitionEvent =
  _speechMod?.useSpeechRecognitionEvent ?? useNoopEvent;

export default function VoiceConversationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const s = styles(colors);

  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState<ProcessingStep>("thinking");
  const [messages, setMessages] = useState<Message[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const soundRef = useRef<Audio.Sound | null>(null);
  const scrollRef = useRef<ScrollView>(null);
  const phaseRef = useRef<Phase>("idle");
  phaseRef.current = phase;
  const transcriptRef = useRef("");
  const messagesRef = useRef<Message[]>([]);
  messagesRef.current = messages;

  const circleScale = useSharedValue(1);
  const circleOpacity = useSharedValue(1);

  useEffect(() => {
    Audio.setAudioModeAsync({ playsInSilentModeIOS: true }).catch(() => {});
    return () => {
      SpeechModule?.stop();
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  useEffect(() => {
    cancelAnimation(circleScale);
    cancelAnimation(circleOpacity);
    if (phase === "recording") {
      circleScale.value = withRepeat(
        withSequence(
          withTiming(1.18, { duration: 350 }),
          withTiming(1.0, { duration: 350 })
        ),
        -1,
        false
      );
      circleOpacity.value = 1;
    } else if (phase === "speaking") {
      circleScale.value = withRepeat(
        withSequence(
          withTiming(1.06, { duration: 700 }),
          withTiming(1.0, { duration: 700 })
        ),
        -1,
        true
      );
      circleOpacity.value = 1;
    } else if (phase === "processing") {
      circleScale.value = withRepeat(
        withSequence(
          withTiming(0.92, { duration: 500 }),
          withTiming(1.0, { duration: 500 })
        ),
        -1,
        true
      );
      circleOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1,
        true
      );
    } else {
      circleScale.value = withTiming(1, { duration: 250 });
      circleOpacity.value = withTiming(1, { duration: 250 });
    }
  }, [phase]);

  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: circleScale.value }],
    opacity: circleOpacity.value,
  }));

  const appendMessage = useCallback((msg: Message) => {
    setMessages((prev) => {
      const next = [...prev, msg];
      return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
    });
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, []);

  const processTranscript = useCallback(
    async (text: string) => {
      if (!text.trim()) {
        setErrorMsg("Could not hear you. Please try again.");
        setPhase("idle");
        return;
      }

      const userMsg: Message = { role: "user", content: text };
      appendMessage(userMsg);

      try {
        setStep("thinking");
        setPhase("processing");
        const history = [...messagesRef.current, userMsg].slice(-10);
        const chatRes = await fetch(`${API_BASE}/api/voice/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history }),
        });
        if (!chatRes.ok) {
          const e = await chatRes.json().catch(() => ({}));
          throw new Error((e as any).error ?? "Chat failed");
        }
        const { reply } = (await chatRes.json()) as { reply: string };
        const assistantMsg: Message = { role: "assistant", content: reply };
        appendMessage(assistantMsg);

        setStep("synthesizing");
        const speakRes = await fetch(`${API_BASE}/api/voice/speak`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: reply }),
        });
        if (!speakRes.ok) {
          const e = await speakRes.json().catch(() => ({}));
          throw new Error((e as any).error ?? "Speech failed");
        }
        const { audio, mimeType } = (await speakRes.json()) as {
          audio: string;
          mimeType: string;
        };

        setPhase("speaking");
        await soundRef.current?.unloadAsync().catch(() => {});
        const { sound } = await Audio.Sound.createAsync({
          uri: `data:${mimeType};base64,${audio}`,
        });
        soundRef.current = sound;
        sound.setOnPlaybackStatusUpdate((status) => {
          if (status.isLoaded && status.didJustFinish) {
            sound.unloadAsync().catch(() => {});
            soundRef.current = null;
            setPhase("idle");
          }
        });
        await sound.playAsync();
      } catch (err: any) {
        setErrorMsg(err?.message ?? "Something went wrong. Please try again.");
        setPhase("idle");
      }
    },
    [appendMessage]
  );

  useSpeechRecognitionEvent("result", (event: any) => {
    const text = event.results?.[0]?.transcript ?? "";
    transcriptRef.current = text;
  });

  useSpeechRecognitionEvent("end", () => {
    if (phaseRef.current === "recording" || phaseRef.current === "processing") {
      processTranscript(transcriptRef.current);
      transcriptRef.current = "";
    }
  });

  useSpeechRecognitionEvent("error", (event: any) => {
    const msg = (event.message as string | undefined) ?? "Speech recognition error";
    if (phaseRef.current === "recording" || phaseRef.current === "processing") {
      setErrorMsg(msg);
      setPhase("idle");
      transcriptRef.current = "";
    }
  });

  const handlePressIn = useCallback(async () => {
    if (phaseRef.current !== "idle") return;
    setErrorMsg(null);
    transcriptRef.current = "";

    if (!SpeechModule) {
      setErrorMsg(
        "Voice recognition requires a development build — it doesn't work in Expo Go. Build the APK to use this feature."
      );
      return;
    }

    await soundRef.current?.stopAsync().catch(() => {});
    await soundRef.current?.unloadAsync().catch(() => {});
    soundRef.current = null;

    const { granted } = await SpeechModule.requestPermissionsAsync();
    if (!granted) {
      setErrorMsg("Microphone permission not granted. Please allow it in settings.");
      return;
    }

    SpeechModule.start({ lang: "en-US", continuous: false, interimResults: true });
    setPhase("recording");
  }, []);

  const handlePressOut = useCallback(() => {
    if (phaseRef.current !== "recording") return;
    setPhase("processing");
    SpeechModule?.stop();
  }, []);

  const circleColor =
    phase === "recording"
      ? "#EF4444"
      : phase === "speaking"
        ? colors.success
        : phase === "processing"
          ? colors.warning
          : colors.primary;

  const circleEmoji =
    phase === "speaking" ? "🔊" : phase === "processing" ? "💭" : "🎤";

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const visibleMessages = messages.slice(-4);

  return (
    <View style={[s.root, { backgroundColor: colors.background }]}>
      {/* Nav */}
      <View style={[s.nav, { paddingTop: topPad + 12 }]}>
        <Pressable onPress={() => router.back()} style={s.backBtn} hitSlop={12}>
          <Text style={{ fontSize: 22, color: colors.foreground }}>←</Text>
        </Pressable>
        <Text style={s.navTitle}>Voice Chat</Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Dev-build notice when SpeechModule unavailable */}
      {!SpeechModule && (
        <View style={[s.noticeBanner, { backgroundColor: colors.warning + "20" }]}>
          <Text style={[s.noticeText, { color: colors.warning }]}>
            🛠️ Voice recognition requires a development build (APK). Navigation and UI work in Expo Go.
          </Text>
        </View>
      )}

      {/* Chat history */}
      <ScrollView
        ref={scrollRef}
        style={s.chatScroll}
        contentContainerStyle={s.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {visibleMessages.length === 0 && (
          <View style={s.emptyState}>
            <Text style={s.emptyEmoji}>🎙️</Text>
            <Text style={[s.emptyText, { color: colors.mutedForeground }]}>
              Hold the button below and speak English.{"\n"}
              Your AI tutor will respond!
            </Text>
          </View>
        )}
        {visibleMessages.map((msg, i) => (
          <View
            key={i}
            style={[
              s.bubble,
              msg.role === "user" ? s.bubbleUser : s.bubbleAI,
              {
                backgroundColor:
                  msg.role === "user" ? colors.primary : colors.card,
                alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              },
            ]}
          >
            <Text
              style={[
                s.bubbleText,
                {
                  color:
                    msg.role === "user"
                      ? colors.primaryForeground
                      : colors.foreground,
                },
              ]}
            >
              {msg.content}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Circle + status */}
      <View style={s.circleArea}>
        <Animated.View
          style={[
            s.circle,
            { backgroundColor: circleColor + "22", borderColor: circleColor },
            circleStyle,
          ]}
        >
          <View style={[s.circleInner, { backgroundColor: circleColor }]}>
            {phase === "processing" ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : (
              <Text style={s.circleEmoji}>{circleEmoji}</Text>
            )}
          </View>
        </Animated.View>

        <Text style={[s.statusText, { color: colors.mutedForeground }]}>
          {phase === "processing" ? STEP_LABEL[step] : PHASE_LABEL[phase]}
        </Text>
      </View>

      {/* Error */}
      {errorMsg && (
        <View style={[s.errorBanner, { backgroundColor: colors.destructive + "18" }]}>
          <Text style={[s.errorText, { color: colors.destructive }]}>⚠️ {errorMsg}</Text>
        </View>
      )}

      {/* Hold button */}
      <View style={[s.buttonArea, { paddingBottom: bottomPad + 24 }]}>
        <Text style={[s.holdHint, { color: colors.mutedForeground }]}>
          {phase === "idle" ? "Hold the button to speak" : " "}
        </Text>
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          disabled={phase === "processing" || phase === "speaking"}
          style={({ pressed }) => [
            s.holdButton,
            {
              backgroundColor:
                phase === "recording"
                  ? "#EF4444"
                  : phase === "processing" || phase === "speaking"
                    ? colors.muted
                    : pressed
                      ? colors.primary + "cc"
                      : colors.primary,
              transform: [{ scale: phase === "recording" ? 1.05 : 1 }],
            },
          ]}
        >
          <Text style={s.holdButtonEmoji}>
            {phase === "recording" ? "⏹" : phase === "speaking" ? "🔊" : "🎤"}
          </Text>
          <Text style={s.holdButtonLabel}>
            {phase === "recording"
              ? "Release to send"
              : phase === "processing"
                ? "Processing…"
                : phase === "speaking"
                  ? "Speaking…"
                  : "Hold to speak"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function styles(colors: ReturnType<typeof import("@/hooks/useColors").useColors>) {
  return StyleSheet.create({
    root: { flex: 1 },
    nav: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backBtn: { width: 36, alignItems: "flex-start", justifyContent: "center" },
    navTitle: {
      flex: 1,
      textAlign: "center",
      fontSize: 17,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    noticeBanner: {
      marginHorizontal: 16,
      marginTop: 10,
      borderRadius: 10,
      padding: 12,
    },
    noticeText: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
      lineHeight: 18,
    },
    chatScroll: { flex: 1 },
    chatContent: { padding: 16, gap: 10 },
    emptyState: { alignItems: "center", paddingTop: 24, gap: 12 },
    emptyEmoji: { fontSize: 48 },
    emptyText: {
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
      lineHeight: 22,
    },
    bubble: {
      maxWidth: "82%",
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    bubbleUser: { borderBottomRightRadius: 4 },
    bubbleAI: { borderBottomLeftRadius: 4 },
    bubbleText: { fontSize: 16, fontFamily: "Inter_400Regular", lineHeight: 22 },
    circleArea: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 28,
      gap: 16,
    },
    circle: {
      width: 200,
      height: 200,
      borderRadius: 100,
      borderWidth: 3,
      alignItems: "center",
      justifyContent: "center",
    },
    circleInner: {
      width: 148,
      height: 148,
      borderRadius: 74,
      alignItems: "center",
      justifyContent: "center",
    },
    circleEmoji: { fontSize: 52 },
    statusText: {
      fontSize: 15,
      fontFamily: "Inter_500Medium",
      letterSpacing: 0.2,
    },
    errorBanner: {
      marginHorizontal: 20,
      borderRadius: 10,
      padding: 12,
      marginBottom: 8,
    },
    errorText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
    buttonArea: { alignItems: "center", paddingHorizontal: 24, gap: 8 },
    holdHint: { fontSize: 13, fontFamily: "Inter_400Regular" },
    holdButton: {
      width: "100%",
      borderRadius: 16,
      paddingVertical: 18,
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      flexDirection: "row",
    },
    holdButtonEmoji: { fontSize: 22 },
    holdButtonLabel: {
      fontSize: 17,
      fontFamily: "Inter_600SemiBold",
      color: "#fff",
    },
  });
}
