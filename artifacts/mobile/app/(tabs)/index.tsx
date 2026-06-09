import React, { useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const CATEGORY_ICON_EMOJI: Record<string, string> = {
  navigation: "🚌", "shopping-bag": "🛍️", map: "✈️", coffee: "🍽️",
  heart: "❤️", activity: "💬", briefcase: "💼", "book-open": "📖",
  home: "🏠", globe: "🌍",
};
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useApp, Level } from "@/context/AppContext";
import {
  SCENARIOS,
  CATEGORIES,
  getDailyScenario,
} from "@/constants/scenarios";
import { DIALOGUES } from "@/constants/dialogues";

const LEVELS: { id: Level; label: string; desc: string }[] = [
  { id: "beginner", label: "Beginner", desc: "Simple sentences & hints" },
  { id: "intermediate", label: "Intermediate", desc: "Natural grammar & flow" },
  { id: "advanced", label: "Advanced", desc: "Native-like English" },
];

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return { greeting: "Good morning", emoji: "👋", subtitle: "Ready for a quick session?" };
  if (hour < 18) return { greeting: "Good afternoon", emoji: "☀️", subtitle: "Ready for a quick session?" };
  return { greeting: "Good evening", emoji: "🌙", subtitle: "Ready for a quick session?" };
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { level, setLevel, xp, streak, currentLevel, xpProgress, xpToNextLevel, history } = useApp();
  const featuredScenarios = useMemo(() => {
    const shuffled = [...SCENARIOS].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  }, []);
  const daily = getDailyScenario();
  const { greeting, emoji, subtitle } = getTimeGreeting();

  const todayStr = new Date().toISOString().split("T")[0]!;

  const completedToday = useMemo(
    () =>
      new Set(
        history
          .filter((h) => h.date.startsWith(todayStr))
          .map((h) => h.scenario)
      ),
    [history, todayStr]
  );

  const handleRandomScenario = useCallback(() => {
    const unseen = SCENARIOS.filter((s) => !completedToday.has(s.goal));
    const pool = unseen.length > 0 ? unseen : SCENARIOS;
    const sc = pool[Math.floor(Math.random() * pool.length)]!;
    router.push({ pathname: "/session", params: { scenarioId: sc.id } });
  }, [completedToday]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const s = styles(colors);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: (Platform.OS === "web" ? 34 : insets.bottom) + 80 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[s.header, { paddingTop: topPad + 16 }]}>
        <View style={{ flex: 1 }}>
          <Text style={s.headerGreeting}>
            {greeting} {emoji}
          </Text>
          <Text style={s.headerSubtitle}>{subtitle}</Text>
        </View>
        <View style={s.streakBadge}>
          <Text style={{ fontSize: 14 }}>⚡</Text>
          <Text style={s.streakText}>{streak}</Text>
        </View>
      </View>

      {/* XP Progress */}
      <View style={[s.card, { marginHorizontal: 20, marginTop: 20 }]}>
        <View style={s.xpRow}>
          <View>
            <Text style={s.xpLabel}>Level {currentLevel}</Text>
            <Text style={s.xpTotal}>{xp} XP total</Text>
          </View>
          <Text style={s.xpToNext}>{xpToNextLevel} XP to next level</Text>
        </View>
        <View style={s.progressTrack}>
          <View style={[s.progressFill, { width: `${Math.round(xpProgress * 100)}%` }]} />
        </View>
      </View>

      {/* Daily Challenge */}
      <View style={s.sectionHeader}>
        <Text style={s.sectionTitle}>Daily Challenge</Text>
      </View>
      <TouchableOpacity
        style={[s.dailyCard, { marginHorizontal: 20 }]}
        activeOpacity={0.85}
        onPress={() =>
          router.push({
            pathname: "/session",
            params: { scenarioId: daily.id, isDaily: "1" },
          })
        }
      >
        <View style={s.dailyBadge}>
          <Text style={s.dailyBadgeText}>TODAY</Text>
        </View>
        <Text style={s.dailySituation}>{daily.title}</Text>
        <Text style={s.dailyPrompt}>{daily.goal}</Text>
        <View style={s.dailyFooter}>
          <Text style={s.dailyCategory}>{daily.category}</Text>
          <View style={s.dailyArrow}>
            <Text style={{ fontSize: 18, color: colors.primaryForeground }}>→</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Random Scenario */}
      <TouchableOpacity
        style={[s.randomButton, { marginHorizontal: 20, marginTop: 12 }]}
        activeOpacity={0.88}
        onPress={handleRandomScenario}
      >
        <Text style={{ fontSize: 17 }}>🎲</Text>
        <Text style={s.randomButtonText}>Random scenario</Text>
      </TouchableOpacity>

      {/* Voice Chat */}
      <TouchableOpacity
        style={[s.voiceButton, { marginHorizontal: 20, marginTop: 10 }]}
        activeOpacity={0.88}
        onPress={() => router.push("/voice")}
      >
        <Text style={{ fontSize: 17 }}>🎙️</Text>
        <Text style={s.voiceButtonText}>Talk to AI tutor</Text>
      </TouchableOpacity>

      {/* Level Selector */}
      <View style={s.sectionHeader}>
        <Text style={s.sectionTitle}>Your Level</Text>
      </View>
      <View style={s.levelRow}>
        {LEVELS.map((l) => (
          <TouchableOpacity
            key={l.id}
            style={[s.levelChip, level === l.id && s.levelChipActive]}
            onPress={() => setLevel(l.id)}
            activeOpacity={0.8}
          >
            <Text style={[s.levelChipText, level === l.id && s.levelChipTextActive]}>
              {l.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Categories */}
      <View style={s.sectionHeader}>
        <Text style={s.sectionTitle}>Categories</Text>
      </View>
      <View style={s.categoriesGrid}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={s.categoryCard}
            activeOpacity={0.8}
            onPress={() =>
              router.push({ pathname: "/category", params: { categoryId: cat.id } })
            }
          >
            <View style={s.categoryIconBox}>
              <Text style={{ fontSize: 20 }}>{CATEGORY_ICON_EMOJI[cat.icon] ?? "📌"}</Text>
            </View>
            <Text style={s.categoryLabel}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Practice Scenarios */}
      <View style={s.sectionHeader}>
        <Text style={s.sectionTitle}>Practice Scenarios</Text>
      </View>
      <View style={{ paddingHorizontal: 20, gap: 10 }}>
        {featuredScenarios.map((sc) => (
          <TouchableOpacity
            key={sc.id}
            style={s.scenarioCard}
            activeOpacity={0.85}
            onPress={() =>
              router.push({ pathname: "/session", params: { scenarioId: sc.id } })
            }
          >
            <View style={s.scenarioLeft}>
              <Text style={{ fontSize: 16 }}>{CATEGORY_ICON_EMOJI[sc.categoryIcon] ?? "📌"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.scenarioSituation}>{sc.title}</Text>
                <Text style={s.scenarioPrompt} numberOfLines={1}>{sc.goal}</Text>
              </View>
            </View>
            <Text style={{ fontSize: 18, color: colors.mutedForeground }}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Full Conversations */}
      <View style={s.sectionHeader}>
        <Text style={s.sectionTitle}>Full Conversations</Text>
        <Text style={s.sectionSubtitle}>Role-play with AI characters</Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
        style={{ marginBottom: 4 }}
      >
        {DIALOGUES.map((d) => (
          <TouchableOpacity
            key={d.id}
            style={s.dialogueCard}
            activeOpacity={0.85}
            onPress={() =>
              router.push({ pathname: "/dialogue", params: { dialogueId: d.id } })
            }
          >
            <View style={s.dialogueCardTop}>
              <Text style={{ fontSize: 16 }}>💬</Text>
              <Text style={s.dialogueCardCategory}>{d.category}</Text>
            </View>
            <Text style={s.dialogueCardTitle}>{d.title}</Text>
            <Text style={s.dialogueCardCharacter}>{d.character}</Text>
            <View style={s.dialogueCardFooter}>
              <Text style={s.dialogueCardTurns}>5 turns</Text>
              <Text style={{ fontSize: 14, color: colors.mutedForeground }}>→</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

const styles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingBottom: 8,
    },
    headerGreeting: {
      fontSize: 24,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 2,
    },
    headerSubtitle: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    streakBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.warningLight,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
    },
    streakText: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.warning,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    xpRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-end",
      marginBottom: 12,
    },
    xpLabel: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    xpTotal: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
    xpToNext: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    progressTrack: {
      height: 6,
      backgroundColor: colors.muted,
      borderRadius: 3,
      overflow: "hidden",
    },
    progressFill: {
      height: 6,
      backgroundColor: colors.primary,
      borderRadius: 3,
    },
    sectionHeader: {
      paddingHorizontal: 20,
      marginTop: 28,
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    sectionSubtitle: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
    dialogueCard: {
      width: 160,
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 5,
    },
    dialogueCardTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginBottom: 2,
    },
    dialogueCardCategory: {
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      color: colors.primary,
      textTransform: "uppercase",
      letterSpacing: 0.4,
    },
    dialogueCardTitle: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      lineHeight: 19,
    },
    dialogueCardCharacter: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    dialogueCardFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 6,
    },
    dialogueCardTurns: {
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    dailyCard: {
      backgroundColor: colors.navy,
      borderRadius: colors.radius,
      padding: 20,
    },
    dailyBadge: {
      alignSelf: "flex-start",
      backgroundColor: colors.primary,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 4,
      marginBottom: 12,
    },
    dailyBadgeText: {
      fontSize: 10,
      fontFamily: "Inter_700Bold",
      color: "#fff",
      letterSpacing: 1,
    },
    dailySituation: {
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: "rgba(255,255,255,0.6)",
      marginBottom: 4,
    },
    dailyPrompt: {
      fontSize: 20,
      fontFamily: "Inter_600SemiBold",
      color: "#fff",
      lineHeight: 28,
    },
    dailyFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 16,
    },
    dailyCategory: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: "rgba(255,255,255,0.5)",
      textTransform: "capitalize",
    },
    dailyArrow: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    randomButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: "transparent",
      borderRadius: colors.radius,
      paddingVertical: 14,
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    randomButtonText: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.primary,
    },
    voiceButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderRadius: colors.radius,
      paddingVertical: 14,
      backgroundColor: "#7C3AED",
    },
    voiceButtonText: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: "#fff",
    },
    levelRow: {
      flexDirection: "row",
      paddingHorizontal: 20,
      gap: 8,
    },
    levelChip: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 8,
      alignItems: "center",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    levelChipActive: {
      backgroundColor: colors.secondary,
      borderColor: colors.primary,
    },
    levelChipText: {
      fontSize: 15,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    levelChipTextActive: {
      color: colors.primary,
      fontFamily: "Inter_600SemiBold",
    },
    categoriesGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      paddingHorizontal: 20,
      gap: 10,
      marginBottom: 4,
    },
    categoryCard: {
      width: "30.5%",
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 14,
      alignItems: "center",
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    categoryIconBox: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    categoryLabel: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
      textAlign: "center",
    },
    scenarioCard: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderWidth: 1,
      borderColor: colors.border,
    },
    scenarioLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      flex: 1,
    },
    scenarioSituation: {
      fontSize: 16,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
      marginBottom: 2,
    },
    scenarioPrompt: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
  });
