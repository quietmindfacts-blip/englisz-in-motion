import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { DIALOGUES } from "@/constants/dialogues";
import {
  useCheckDialogueTurn,
  useDialogueSummary,
} from "@workspace/api-client-react";

type Phase = "conversation" | "submitting" | "summary-loading" | "summary";

type AiMsg = { kind: "ai"; text: string };
type UserMsg = {
  kind: "user";
  text: string;
  hint: string;
  score?: number;
  quick_tip?: string;
  corrected?: string;
  xp?: number;
  pending?: boolean;
};
type ChatMsg = AiMsg | UserMsg;

function AiBubble({ text, colors }: { text: string; colors: any }) {
  return (
    <View style={{ alignItems: "flex-start", marginBottom: 14, maxWidth: "82%" }}>
      <View
        style={{
          backgroundColor: colors.navy,
          borderRadius: 18,
          borderBottomLeftRadius: 4,
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <Text
          style={{
            fontSize: 17,
            color: "#fff",
            fontFamily: "Inter_400Regular",
            lineHeight: 24,
          }}
        >
          {text}
        </Text>
      </View>
    </View>
  );
}

function UserBubble({ msg, colors }: { msg: UserMsg; colors: any }) {
  const isGood = (msg.score ?? 0) >= 7;
  const hasFeedback = msg.score !== undefined && !msg.pending;
  const showCorrection =
    hasFeedback &&
    msg.corrected &&
    msg.corrected.trim().toLowerCase() !== msg.text.trim().toLowerCase();

  return (
    <View
      style={{
        alignItems: "flex-end",
        marginBottom: 14,
        alignSelf: "flex-end",
        maxWidth: "82%",
      }}
    >
      <View
        style={{
          backgroundColor: colors.primary,
          borderRadius: 18,
          borderBottomRightRadius: 4,
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderWidth: hasFeedback ? 2 : 0,
          borderColor: hasFeedback
            ? isGood
              ? colors.success
              : colors.warning
            : "transparent",
        }}
      >
        {msg.pending ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text
            style={{
              fontSize: 17,
              color: "#fff",
              fontFamily: "Inter_400Regular",
              lineHeight: 24,
            }}
          >
            {msg.text}
          </Text>
        )}
      </View>

      {hasFeedback && (
        <View
          style={{
            marginTop: 5,
            backgroundColor: isGood ? colors.success + "15" : colors.warning + "15",
            borderRadius: 10,
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderWidth: 1,
            borderColor: isGood ? colors.success + "35" : colors.warning + "35",
            maxWidth: "110%",
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: colors.foreground,
              lineHeight: 20,
            }}
          >
            {isGood ? "✓ " : "💡 "}
            {msg.quick_tip}
          </Text>
          {showCorrection && (
            <Text
              style={{
                fontSize: 13,
                fontFamily: "Inter_500Medium",
                color: colors.mutedForeground,
                marginTop: 3,
                fontStyle: "italic",
              }}
            >
              → {msg.corrected}
            </Text>
          )}
        </View>
      )}

      {hasFeedback && msg.xp !== undefined && (
        <Text
          style={{
            fontSize: 11,
            color: colors.mutedForeground,
            fontFamily: "Inter_400Regular",
            marginTop: 3,
          }}
        >
          +{msg.xp} XP
        </Text>
      )}
    </View>
  );
}

function SummaryView({
  summary,
  colors,
  onDone,
}: {
  summary: any;
  colors: any;
  onDone: () => void;
}) {
  const score = Number(summary.overall_score);
  const scoreColor =
    score >= 7 ? colors.success : score >= 4 ? colors.warning : colors.destructive;

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 20, paddingBottom: 60 }}
      showsVerticalScrollIndicator={false}
    >
      <Text
        style={{
          fontSize: 22,
          fontFamily: "Inter_700Bold",
          color: colors.foreground,
          textAlign: "center",
          marginBottom: 4,
        }}
      >
        Conversation Complete!
      </Text>
      <Text
        style={{
          fontSize: 14,
          fontFamily: "Inter_400Regular",
          color: colors.mutedForeground,
          textAlign: "center",
          marginBottom: 24,
        }}
      >
        Here's how you did
      </Text>

      {/* Score circle */}
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        <View
          style={{
            width: 92,
            height: 92,
            borderRadius: 46,
            backgroundColor: scoreColor + "18",
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 3,
            borderColor: scoreColor,
          }}
        >
          <Text
            style={{ fontSize: 28, fontFamily: "Inter_700Bold", color: scoreColor }}
          >
            {score.toFixed(1)}
          </Text>
          <Text
            style={{ fontSize: 11, fontFamily: "Inter_400Regular", color: scoreColor }}
          >
            / 10
          </Text>
        </View>
      </View>

      {/* XP */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          marginBottom: 20,
          backgroundColor: colors.successLight,
          borderRadius: 10,
          padding: 12,
        }}
      >
        <Feather name="zap" size={16} color={colors.success} />
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_600SemiBold",
            color: colors.success,
          }}
        >
          +{summary.total_xp} XP earned
        </Text>
      </View>

      {/* Motivational */}
      <Text
        style={{
          fontSize: 17,
          fontFamily: "Inter_500Medium",
          color: colors.foreground,
          textAlign: "center",
          marginBottom: 20,
          lineHeight: 24,
        }}
      >
        {summary.motivational_message}
      </Text>

      {/* Best sentence */}
      <View
        style={{
          backgroundColor: colors.success + "12",
          borderRadius: 10,
          padding: 14,
          marginBottom: 10,
          borderLeftWidth: 3,
          borderLeftColor: colors.success,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontFamily: "Inter_600SemiBold",
            color: colors.success,
            textTransform: "uppercase",
            letterSpacing: 0.5,
            marginBottom: 6,
          }}
        >
          🏆 Best sentence
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_400Regular",
            color: colors.foreground,
            lineHeight: 23,
          }}
        >
          {summary.best_sentence}
        </Text>
      </View>

      {/* Worst sentence */}
      <View
        style={{
          backgroundColor: colors.warning + "12",
          borderRadius: 10,
          padding: 14,
          marginBottom: 10,
          borderLeftWidth: 3,
          borderLeftColor: colors.warning,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontFamily: "Inter_600SemiBold",
            color: colors.warning,
            textTransform: "uppercase",
            letterSpacing: 0.5,
            marginBottom: 6,
          }}
        >
          💡 Room to improve
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_400Regular",
            color: colors.foreground,
            lineHeight: 23,
          }}
        >
          {summary.worst_sentence}
        </Text>
      </View>

      {/* Main tip */}
      <View
        style={{
          backgroundColor: colors.muted,
          borderRadius: 10,
          padding: 14,
          marginBottom: 24,
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontFamily: "Inter_600SemiBold",
            color: colors.mutedForeground,
            textTransform: "uppercase",
            letterSpacing: 0.5,
            marginBottom: 6,
          }}
        >
          Main takeaway
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_400Regular",
            color: colors.foreground,
            lineHeight: 23,
          }}
        >
          {summary.main_tip}
        </Text>
      </View>

      <TouchableOpacity
        style={{
          backgroundColor: colors.foreground,
          borderRadius: 12,
          paddingVertical: 16,
          alignItems: "center",
        }}
        onPress={onDone}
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
    </ScrollView>
  );
}

export default function DialogueScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { dialogueId } = useLocalSearchParams<{ dialogueId: string }>();
  const { level, addSession } = useApp();

  const dialogue = DIALOGUES.find((d) => d.id === dialogueId) ?? DIALOGUES[0]!;

  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [answer, setAnswer] = useState("");
  const [userTurnsDone, setUserTurnsDone] = useState(0);
  const [phase, setPhase] = useState<Phase>("conversation");
  const [summary, setSummary] = useState<any>(null);
  const scrollRef = useRef<ScrollView>(null);
  const completedTurns = useRef<
    { aiLine: string; userAnswer: string; score: number }[]
  >([]);

  const checkTurnMutation = useCheckDialogueTurn();
  const summaryMutation = useDialogueSummary();

  useEffect(() => {
    const firstAi = dialogue.turns[0];
    if (firstAi && firstAi.speaker === "AI") {
      setMsgs([{ kind: "ai", text: firstAi.text }]);
    }
    setUserTurnsDone(0);
    setAnswer("");
    setPhase("conversation");
    setSummary(null);
    completedTurns.current = [];
  }, [dialogue.id]);

  useEffect(() => {
    if (msgs.length > 0) {
      setTimeout(
        () => scrollRef.current?.scrollToEnd({ animated: true }),
        120
      );
    }
  }, [msgs.length]);

  const currentHintTurn = userTurnsDone < 5 ? dialogue.turns[userTurnsDone * 2 + 1] : null;
  const currentHint = currentHintTurn?.speaker === "USER" ? currentHintTurn.hint : "";

  const handleSubmit = useCallback(() => {
    if (!answer.trim() || phase !== "conversation") return;
    Keyboard.dismiss();

    const aiTurn = dialogue.turns[userTurnsDone * 2];
    const aiLine = aiTurn?.speaker === "AI" ? aiTurn.text : "";
    const userAnswer = answer.trim();
    const turnNumber = userTurnsDone + 1;
    const hint = currentHint;

    setMsgs((prev) => [
      ...prev,
      { kind: "user", text: userAnswer, hint, pending: true },
    ]);
    setAnswer("");
    setPhase("submitting");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    checkTurnMutation.mutate(
      {
        data: {
          aiLine,
          userAnswer,
          turnNumber,
          character: dialogue.character,
          dialogueContext: dialogue.setting,
          level,
        },
      },
      {
        onSuccess: (data) => {
          setMsgs((prev) => {
            const updated = [...prev];
            const lastIdx = updated.length - 1;
            const last = updated[lastIdx];
            if (last?.kind === "user") {
              updated[lastIdx] = {
                ...last,
                pending: false,
                score: data.score,
                quick_tip: data.quick_tip,
                corrected: data.corrected,
                xp: data.xp,
              };
            }
            return updated;
          });

          completedTurns.current.push({ aiLine, userAnswer, score: data.score });
          const nextDone = userTurnsDone + 1;
          setUserTurnsDone(nextDone);

          Haptics.notificationAsync(
            data.score >= 7
              ? Haptics.NotificationFeedbackType.Success
              : Haptics.NotificationFeedbackType.Warning
          );

          if (nextDone < 5) {
            const nextAiTurn = dialogue.turns[nextDone * 2];
            const nextAiText =
              nextAiTurn?.speaker === "AI" ? nextAiTurn.text : "";
            setTimeout(() => {
              setMsgs((prev) => [...prev, { kind: "ai", text: nextAiText }]);
              setPhase("conversation");
            }, 500);
          } else {
            setPhase("summary-loading");
            summaryMutation.mutate(
              {
                data: {
                  character: dialogue.character,
                  setting: dialogue.setting,
                  level,
                  turns: completedTurns.current,
                },
              },
              {
                onSuccess: (summaryData) => {
                  addSession({
                    scenario: `Dialogue: ${dialogue.title}`,
                    userAnswer: "dialogue",
                    correctedSentence: summaryData.best_sentence,
                    score: Math.round(summaryData.overall_score),
                    xpGained: summaryData.total_xp,
                    level,
                  });
                  setSummary(summaryData);
                  setPhase("summary");
                },
                onError: () => {
                  const avgScore =
                    completedTurns.current.reduce((s, t) => s + t.score, 0) / 5;
                  const totalXp = completedTurns.current.reduce(
                    (s, t) =>
                      s + (t.score >= 7 ? 15 : t.score >= 4 ? 10 : 6),
                    0
                  );
                  setSummary({
                    overall_score: avgScore,
                    best_sentence: "—",
                    worst_sentence: "—",
                    main_tip: "Dobra robota! Ćwicz regularnie.",
                    total_xp: totalXp,
                    motivational_message: "Great conversation practice!",
                  });
                  setPhase("summary");
                },
              }
            );
          }
        },
        onError: () => {
          setMsgs((prev) => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last?.kind === "user") {
              updated[updated.length - 1] = { ...last, pending: false };
            }
            return updated;
          });
          setPhase("conversation");
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        },
      }
    );
  }, [
    answer,
    phase,
    userTurnsDone,
    dialogue,
    level,
    currentHint,
    checkTurnMutation,
    summaryMutation,
    addSession,
  ]);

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
        <TouchableOpacity
          onPress={() => router.back()}
          style={s.backBtn}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={s.navTitle} numberOfLines={1}>
          {dialogue.title}
        </Text>
        {phase !== "summary" && phase !== "summary-loading" ? (
          <View style={s.turnBadge}>
            <Text style={s.turnBadgeText}>
              {Math.min(userTurnsDone + 1, 5)}/5
            </Text>
          </View>
        ) : (
          <View style={{ width: 44 }} />
        )}
      </View>

      {phase === "summary-loading" ? (
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            padding: 20,
          }}
        >
          <ActivityIndicator size="large" color={colors.primary} />
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_500Medium",
              color: colors.foreground,
            }}
          >
            Preparing your summary...
          </Text>
          <Text
            style={{
              fontSize: 13,
              fontFamily: "Inter_400Regular",
              color: colors.mutedForeground,
              textAlign: "center",
            }}
          >
            AI is reviewing your full conversation
          </Text>
        </View>
      ) : phase === "summary" && summary ? (
        <SummaryView
          summary={summary}
          colors={colors}
          onDone={() => router.back()}
        />
      ) : (
        <>
          {/* Character header */}
          <View style={s.characterHeader}>
            <View style={s.characterAvatar}>
              <Feather name="user" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.characterName}>{dialogue.character}</Text>
              <Text style={s.characterSetting} numberOfLines={1}>
                {dialogue.setting}
              </Text>
            </View>
          </View>

          {/* Turn progress segments */}
          <View style={s.progressBar}>
            {[0, 1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={[
                  s.progressSegment,
                  i < userTurnsDone && s.progressSegmentDone,
                  i === userTurnsDone && s.progressSegmentActive,
                ]}
              />
            ))}
          </View>

          {/* Chat */}
          <ScrollView
            ref={scrollRef}
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {msgs.map((msg, i) =>
              msg.kind === "ai" ? (
                <AiBubble key={i} text={msg.text} colors={colors} />
              ) : (
                <UserBubble key={i} msg={msg} colors={colors} />
              )
            )}
            <View style={{ height: 12 }} />
          </ScrollView>

          {/* Input area */}
          {(phase === "conversation" || phase === "submitting") && (
            <View style={[s.inputArea, { paddingBottom: bottomPad + 8 }]}>
              {currentHint ? (
                <Text style={s.hintText}>💬 {currentHint}</Text>
              ) : null}
              <View style={s.inputRow}>
                <TextInput
                  style={[
                    s.textInput,
                    phase === "submitting" && { opacity: 0.5 },
                  ]}
                  value={answer}
                  onChangeText={setAnswer}
                  placeholder="Your answer in English..."
                  placeholderTextColor={colors.mutedForeground}
                  multiline
                  editable={phase === "conversation"}
                  returnKeyType="default"
                  blurOnSubmit={false}
                />
                <TouchableOpacity
                  style={[
                    s.sendBtn,
                    (!answer.trim() || phase !== "conversation") &&
                      s.sendBtnDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={!answer.trim() || phase !== "conversation"}
                  activeOpacity={0.8}
                >
                  {phase === "submitting" ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Feather name="send" size={18} color="#fff" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </>
      )}
    </KeyboardAvoidingView>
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
      marginHorizontal: 8,
    },
    turnBadge: {
      backgroundColor: colors.primary + "18",
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 4,
      minWidth: 44,
      alignItems: "center",
    },
    turnBadgeText: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.primary,
    },
    characterHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    characterAvatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.primary + "18",
      alignItems: "center",
      justifyContent: "center",
    },
    characterName: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    characterSetting: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 1,
    },
    progressBar: {
      flexDirection: "row",
      gap: 4,
      paddingHorizontal: 16,
      paddingVertical: 8,
      backgroundColor: colors.background,
    },
    progressSegment: {
      flex: 1,
      height: 3,
      borderRadius: 2,
      backgroundColor: colors.border,
    },
    progressSegmentDone: {
      backgroundColor: colors.success,
    },
    progressSegmentActive: {
      backgroundColor: colors.primary,
    },
    inputArea: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.background,
      paddingHorizontal: 12,
      paddingTop: 10,
      gap: 8,
    },
    hintText: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      fontStyle: "italic",
      color: colors.mutedForeground,
      lineHeight: 17,
      paddingHorizontal: 4,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: 8,
    },
    textInput: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 17,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
      maxHeight: 100,
    },
    sendBtn: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    sendBtnDisabled: {
      opacity: 0.4,
    },
  });
