import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Animated,
  Platform,
  Keyboard,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

import * as Speech from "expo-speech";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { useVocabulary } from "@/context/VocabularyContext";
import { SCENARIOS } from "@/constants/scenarios";
import { scenarioVocabulary } from "@/constants/vocabulary";
import { useCheckAnswer } from "@workspace/api-client-react";

type Phase = "input" | "loading" | "feedback";

const LOADING_MESSAGES = [
  "Analysing your answer...",
  "Checking grammar...",
  "Finding natural alternatives...",
  "Almost there...",
];

function LoadingView({ colors }: { colors: any }) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [slowWarning, setSlowWarning] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 25000,
      useNativeDriver: false,
    }).start();

    const msgInterval = setInterval(() => {
      setMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 3000);

    const slowTimer = setTimeout(() => setSlowWarning(true), 40000);

    return () => {
      clearInterval(msgInterval);
      clearTimeout(slowTimer);
      progress.stopAnimation();
    };
  }, []);

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["2%", "92%"],
  });

  return (
    <View style={{ alignItems: "center", paddingVertical: 40, paddingHorizontal: 4 }}>
      <View
        style={{
          width: "100%",
          height: 4,
          backgroundColor: colors.muted,
          borderRadius: 2,
          overflow: "hidden",
          marginBottom: 32,
        }}
      >
        <Animated.View
          style={{
            height: 4,
            width: barWidth,
            backgroundColor: colors.primary,
            borderRadius: 2,
          }}
        />
      </View>

      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: colors.primary + "15",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 20,
        }}
      >
        <Feather name="cpu" size={24} color={colors.primary} />
      </View>

      <Text
        style={{
          fontSize: 16,
          fontFamily: "Inter_500Medium",
          color: colors.foreground,
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        {LOADING_MESSAGES[msgIndex]}
      </Text>

      <Text
        style={{
          fontSize: 13,
          fontFamily: "Inter_400Regular",
          color: colors.mutedForeground,
          textAlign: "center",
        }}
      >
        AI is reviewing your English
      </Text>

      {slowWarning && (
        <View
          style={{
            marginTop: 24,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: colors.warning + "15",
            borderRadius: 10,
            paddingHorizontal: 14,
            paddingVertical: 10,
          }}
        >
          <Feather name="clock" size={14} color={colors.warning} />
          <Text
            style={{
              fontSize: 13,
              fontFamily: "Inter_400Regular",
              color: colors.warning,
              flex: 1,
              lineHeight: 18,
            }}
          >
            This is taking longer than usual... still working!
          </Text>
        </View>
      )}
    </View>
  );
}


function useSpeech() {
  const [speakingText, setSpeakingText] = useState<string | null>(null);

  const speak = useCallback(
    (text: string) => {
      if (speakingText === text) {
        Speech.stop();
        setSpeakingText(null);
      } else {
        Speech.stop();
        Speech.speak(text, {
          language: "en-US",
          pitch: 1.0,
          rate: 0.9,
          onDone: () => setSpeakingText(null),
          onStopped: () => setSpeakingText(null),
          onError: () => setSpeakingText(null),
        });
        setSpeakingText(text);
      }
    },
    [speakingText]
  );

  const stop = useCallback(() => {
    Speech.stop();
    setSpeakingText(null);
  }, []);

  return { speak, stop, speakingText };
}

function ListenButton({
  text,
  speak,
  stop,
  speakingText,
  big = false,
  colors,
}: {
  text: string;
  speak: (t: string) => void;
  stop: () => void;
  speakingText: string | null;
  big?: boolean;
  colors: any;
}) {
  const isActive = speakingText === text;

  if (big) {
    return (
      <TouchableOpacity
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: isActive ? colors.success + "25" : colors.success + "15",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: colors.success + "50",
          paddingVertical: 14,
          marginBottom: 12,
        }}
        onPress={() => (isActive ? stop() : speak(text))}
        activeOpacity={0.8}
      >
        <Feather
          name={isActive ? "volume-x" : "volume-2"}
          size={18}
          color={colors.success}
        />
        <Text
          style={{
            fontSize: 15,
            fontFamily: "Inter_600SemiBold",
            color: colors.success,
          }}
        >
          {isActive ? "Stop" : "Listen to native version"}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: isActive ? colors.primary + "20" : colors.muted,
        borderRadius: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
        alignSelf: "flex-start",
        marginTop: 8,
      }}
      onPress={() => (isActive ? stop() : speak(text))}
      activeOpacity={0.7}
    >
      <Feather
        name={isActive ? "volume-x" : "volume-2"}
        size={12}
        color={isActive ? colors.primary : colors.mutedForeground}
      />
      <Text
        style={{
          fontSize: 11,
          fontFamily: "Inter_500Medium",
          color: isActive ? colors.primary : colors.mutedForeground,
        }}
      >
        {isActive ? "Stop" : "Listen"}
      </Text>
    </TouchableOpacity>
  );
}

export default function SessionScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { scenarioId } = useLocalSearchParams<{ scenarioId: string }>();
  const { level, addSession } = useApp();
  const { addWeakWord } = useVocabulary();

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]!;
  const promptText = scenario.goal;

  const [answer, setAnswer] = useState("");
  const [phase, setPhase] = useState<Phase>("input");
  const [feedback, setFeedback] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);
  const speech = useSpeech();

  const checkAnswerMutation = useCheckAnswer();

  const handleSubmit = useCallback(async () => {
    if (!answer.trim()) return;
    Keyboard.dismiss();
    setPhase("loading");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    checkAnswerMutation.mutate(
      {
        data: {
          scenario: promptText,
          userAnswer: answer.trim(),
          level,
        },
      },
      {
        onSuccess: (data) => {
          setFeedback(data);
          setPhase("feedback");
          addSession({
            scenario: promptText,
            userAnswer: answer.trim(),
            correctedSentence: data.corrected_sentence,
            score: data.score,
            xpGained: data.xp_gained,
            level,
          });
          if (data.score < 7) {
            scenario.vocabularyHints.forEach((hint) => {
              const vocabEntry = scenarioVocabulary.find((v) => v.word === hint);
              if (vocabEntry) {
                addWeakWord(vocabEntry.word, vocabEntry.translation, vocabEntry.category);
              }
            });
          }
          Haptics.notificationAsync(
            data.score >= 7
              ? Haptics.NotificationFeedbackType.Success
              : Haptics.NotificationFeedbackType.Warning
          );
        },
        onError: (err: any) => {
          setPhase("input");
          const msg =
            err?.data?.error ??
            err?.message ??
            "Something went wrong. Please try again.";
          setErrorMsg(msg);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        },
      }
    );
  }, [answer, promptText, level, addSession, checkAnswerMutation]);

  const handleNext = useCallback(() => {
    setAnswer("");
    setFeedback(null);
    setErrorMsg(null);
    setPhase("input");
    router.back();
  }, []);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const s = styles(colors);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Nav */}
      <View style={[s.nav, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn} activeOpacity={0.7}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={s.navTitle}>{scenario.situation}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: phase === "input" ? 24 : bottomPad + 60 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Category tag */}
        <View style={s.tagRow}>
          <Feather name={scenario.categoryIcon as any} size={13} color={colors.mutedForeground} />
          <Text style={s.tag}>{scenario.category}</Text>
        </View>

        {/* Prompt card */}
        <View style={s.promptCard}>
          {scenario.situation ? (
            <Text style={s.promptSituation}>{scenario.situation}</Text>
          ) : null}
          <Text style={s.promptLabel}>Your task</Text>
          <Text style={s.promptText}>{promptText}</Text>
          <TouchableOpacity
            style={s.promptListenBtn}
            onPress={() =>
              speech.speakingText === promptText
                ? speech.stop()
                : speech.speak(promptText)
            }
            activeOpacity={0.75}
          >
            <Feather
              name={speech.speakingText === promptText ? "volume-x" : "volume-2"}
              size={13}
              color={speech.speakingText === promptText ? "#fff" : "rgba(255,255,255,0.55)"}
            />
            <Text style={s.promptListenText}>
              {speech.speakingText === promptText ? "Stop" : "Listen"}
            </Text>
          </TouchableOpacity>
          {scenario.pressure && phase === "input" && (
            <View style={s.hintRow}>
              <Feather name="alert-circle" size={12} color="rgba(255,140,100,0.9)" />
              <Text style={s.hintText}>{scenario.pressure}</Text>
            </View>
          )}
        </View>

        {/* Vocabulary hints */}
        {phase === "input" && scenario.vocabularyHints?.length > 0 && (
          <View style={s.hintsRow}>
            <Text style={s.hintsLabel}>Helpful words</Text>
            <View style={s.hintChips}>
              {scenario.vocabularyHints.map((hint, i) => (
                <View key={i} style={s.hintChip}>
                  <Text style={s.hintChipText}>{hint}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Error banner */}
        {errorMsg && phase === "input" && (
          <View style={s.errorBanner}>
            <Feather name="alert-circle" size={14} color={colors.destructive} />
            <Text style={s.errorText}>{errorMsg}</Text>
            <TouchableOpacity onPress={() => setErrorMsg(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Feather name="x" size={14} color={colors.destructive} />
            </TouchableOpacity>
          </View>
        )}

        {/* Loading */}
        {phase === "loading" && <LoadingView colors={colors} />}

        {/* Feedback */}
        {phase === "feedback" && feedback && (
          <FeedbackView feedback={feedback} colors={colors} onNext={handleNext} speech={speech} />
        )}
      </ScrollView>

      {/* Input — pinned above keyboard */}
      {phase === "input" && (
        <View style={[s.inputArea, { paddingBottom: bottomPad + 12 }]}>
          <TextInput
            ref={inputRef}
            style={s.textInput}
            value={answer}
            onChangeText={(t) => { setAnswer(t); if (errorMsg) setErrorMsg(null); }}
            placeholder="Type your answer here..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            autoFocus
            returnKeyType="default"
            blurOnSubmit={false}
          />
          <TouchableOpacity
            style={[s.submitBtn, !answer.trim() && s.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={!answer.trim()}
            activeOpacity={0.85}
          >
            <Text style={s.submitBtnText}>Check my answer</Text>
            <Feather name="arrow-right" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

function ScoreBar({ score, colors }: { score: number; colors: any }) {
  const color =
    score >= 8 ? colors.success : score >= 5 ? colors.warning : colors.destructive;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: color + "20",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{ fontSize: 22, fontFamily: "Inter_700Bold", color }}
        >{score}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View
          style={{
            height: 8,
            backgroundColor: colors.muted,
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${score * 10}%`,
              height: 8,
              backgroundColor: color,
              borderRadius: 4,
            }}
          />
        </View>
        <Text
          style={{
            fontSize: 11,
            color: colors.mutedForeground,
            fontFamily: "Inter_400Regular",
            marginTop: 4,
          }}
        >
          {score}/10
        </Text>
      </View>
    </View>
  );
}

function FeedbackItem({
  label,
  text,
  accent,
  speakable,
  speech,
  colors,
}: {
  label: string;
  text: string;
  accent?: string;
  speakable?: boolean;
  speech?: ReturnType<typeof useSpeech>;
  colors: any;
}) {
  return (
    <View
      style={{
        backgroundColor: accent ? accent + "12" : colors.muted,
        borderRadius: 10,
        padding: 14,
        marginBottom: 10,
        borderLeftWidth: accent ? 3 : 0,
        borderLeftColor: accent ?? "transparent",
      }}
    >
      <Text
        style={{
          fontSize: 11,
          fontFamily: "Inter_600SemiBold",
          color: accent ?? colors.mutedForeground,
          marginBottom: 4,
          textTransform: "uppercase",
          letterSpacing: 0.5,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontSize: 16,
          fontFamily: "Inter_400Regular",
          color: colors.foreground,
          lineHeight: 23,
        }}
      >
        {text}
      </Text>
      {speakable && speech && (
        <ListenButton
          text={text}
          speak={speech.speak}
          stop={speech.stop}
          speakingText={speech.speakingText}
          colors={colors}
        />
      )}
    </View>
  );
}

function FeedbackView({
  feedback,
  colors,
  onNext,
  speech,
}: {
  feedback: any;
  colors: any;
  onNext: () => void;
  speech: ReturnType<typeof useSpeech>;
}) {
  return (
    <View style={{ marginTop: 8 }}>
      {/* Score */}
      <ScoreBar score={feedback.score} colors={colors} />

      {/* XP */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          marginBottom: 20,
          backgroundColor: colors.successLight,
          borderRadius: 8,
          padding: 10,
        }}
      >
        <Feather name="zap" size={14} color={colors.success} />
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_600SemiBold",
            color: colors.success,
          }}
        >
          +{feedback.xp_gained} XP earned
        </Text>
      </View>

      {/* Motivational message */}
      <Text
        style={{
          fontSize: 16,
          fontFamily: "Inter_500Medium",
          color: colors.foreground,
          marginBottom: 20,
          lineHeight: 23,
        }}
      >
        {feedback.motivational_message}
      </Text>

      {/* Big listen button — native version */}
      {feedback.native_version && (
        <ListenButton
          text={feedback.native_version}
          speak={speech.speak}
          stop={speech.stop}
          speakingText={speech.speakingText}
          big
          colors={colors}
        />
      )}

      {/* Feedback items */}
      <FeedbackItem
        label="Corrected"
        text={feedback.corrected_sentence}
        accent={colors.primary}
        speakable
        speech={speech}
        colors={colors}
      />
      <FeedbackItem
        label="Native version"
        text={feedback.native_version}
        accent={colors.success}
        speakable
        speech={speech}
        colors={colors}
      />
      <FeedbackItem
        label="Simpler version"
        text={feedback.simpler_sentence}
        speakable
        speech={speech}
        colors={colors}
      />
      <FeedbackItem
        label="Explanation"
        text={feedback.explanation_pl}
        colors={colors}
      />

      {/* Alternatives */}
      {feedback.alternatives?.length > 0 && (
        <View
          style={{
            backgroundColor: colors.muted,
            borderRadius: 10,
            padding: 14,
            marginBottom: 10,
          }}
        >
          <Text
            style={{
              fontSize: 11,
              fontFamily: "Inter_600SemiBold",
              color: colors.mutedForeground,
              marginBottom: 8,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Alternatives
          </Text>
          {feedback.alternatives.map((alt: string, i: number) => (
            <View
              key={i}
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 8,
                marginBottom: 4,
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: colors.primary,
                  fontFamily: "Inter_600SemiBold",
                  marginTop: 2,
                }}
              >
                {i + 1}.
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "Inter_400Regular",
                  color: colors.foreground,
                  flex: 1,
                  lineHeight: 23,
                }}
              >
                {alt}
              </Text>
            </View>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={{
          backgroundColor: colors.foreground,
          borderRadius: 12,
          paddingVertical: 16,
          alignItems: "center",
          marginTop: 8,
        }}
        onPress={onNext}
        activeOpacity={0.85}
      >
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_600SemiBold",
            color: colors.background,
          }}
        >
          Done
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    nav: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: colors.background,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backBtn: {
      width: 36,
      height: 36,
      alignItems: "center",
      justifyContent: "center",
    },
    navTitle: {
      flex: 1,
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      textAlign: "center",
    },
    tagRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginBottom: 14,
    },
    tag: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
      textTransform: "capitalize",
    },
    promptCard: {
      backgroundColor: colors.navy,
      borderRadius: colors.radius,
      padding: 20,
      marginBottom: 24,
    },
    promptLabel: {
      fontSize: 11,
      fontFamily: "Inter_600SemiBold",
      color: "rgba(255,255,255,0.5)",
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 8,
    },
    promptText: {
      fontSize: 22,
      fontFamily: "Inter_600SemiBold",
      color: "#fff",
      lineHeight: 30,
    },
    promptSituation: {
      fontSize: 16,
      fontFamily: "Inter_400Regular",
      color: "rgba(255,255,255,0.45)",
      marginBottom: 10,
      lineHeight: 22,
    },
    promptListenBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      alignSelf: "flex-start",
      marginTop: 12,
      backgroundColor: "rgba(255,255,255,0.1)",
      borderRadius: 6,
      paddingHorizontal: 9,
      paddingVertical: 5,
    },
    promptListenText: {
      fontSize: 12,
      fontFamily: "Inter_500Medium",
      color: "rgba(255,255,255,0.7)",
    },
    hintRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 12,
    },
    hintText: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: "rgba(255,160,100,0.9)",
      flex: 1,
    },
    hintsRow: {
      marginBottom: 12,
    },
    hintsLabel: {
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
      marginBottom: 7,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    hintChips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    hintChip: {
      backgroundColor: colors.secondary,
      borderRadius: 6,
      paddingHorizontal: 10,
      paddingVertical: 7,
    },
    hintChipText: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.secondaryForeground,
    },
    inputArea: {
      paddingHorizontal: 20,
      paddingTop: 14,
      gap: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.background,
    },
    textInput: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      fontSize: 16,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
      minHeight: 100,
      textAlignVertical: "top",
    },
    submitBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      paddingVertical: 16,
    },
    submitBtnDisabled: {
      opacity: 0.45,
    },
    submitBtnText: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: "#fff",
    },
    errorBanner: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      backgroundColor: colors.destructive + "12",
      borderWidth: 1,
      borderColor: colors.destructive + "40",
      borderRadius: 10,
      padding: 12,
      marginBottom: 14,
    },
    errorText: {
      flex: 1,
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.destructive,
      lineHeight: 18,
    },
  });
