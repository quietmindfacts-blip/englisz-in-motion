import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useApp, Level } from "@/context/AppContext";
import {
  CATEGORIES,
  getRandomScenarios,
  getDailyScenario,
} from "@/constants/scenarios";

const LEVELS: { id: Level; label: string; desc: string }[] = [
  { id: "beginner", label: "Beginner", desc: "Simple sentences & hints" },
  { id: "intermediate", label: "Intermediate", desc: "Natural grammar & flow" },
  { id: "advanced", label: "Advanced", desc: "Native-like English" },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { level, setLevel, xp, streak, currentLevel, xpProgress, xpToNextLevel } = useApp();
  const [featuredScenarios] = useState(() => getRandomScenarios(3));
  const daily = getDailyScenario();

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
        <View>
          <Text style={s.headerGreeting}>Good day</Text>
          <Text style={s.headerTitle}>English in Motion</Text>
        </View>
        <View style={s.streakBadge}>
          <Feather name="zap" size={14} color={colors.warning} />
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
        <Text style={s.dailySituation}>{daily.situation}</Text>
        <Text style={s.dailyPrompt}>{daily.prompt}</Text>
        <View style={s.dailyFooter}>
          <Text style={s.dailyCategory}>{daily.category}</Text>
          <View style={s.dailyArrow}>
            <Feather name="arrow-right" size={16} color={colors.primaryForeground} />
          </View>
        </View>
      </TouchableOpacity>

      {/* Quick Start */}
      <TouchableOpacity
        style={[s.startButton, { marginHorizontal: 20, marginTop: 16 }]}
        activeOpacity={0.88}
        onPress={() =>
          router.push({
            pathname: "/session",
            params: { scenarioId: featuredScenarios[0]?.id ?? daily.id },
          })
        }
      >
        <Feather name="play" size={18} color={colors.primaryForeground} />
        <Text style={s.startButtonText}>Start 2-minute session</Text>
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
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 10 }}
        style={{ marginBottom: 4 }}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={s.categoryCard}
            activeOpacity={0.8}
            onPress={() =>
              router.push({ pathname: "/category", params: { categoryId: cat.id } })
            }
          >
            <View style={s.categoryIcon}>
              <Feather name={cat.icon as any} size={20} color={colors.primary} />
            </View>
            <Text style={s.categoryLabel}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Featured Scenarios */}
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
              <Feather name={sc.categoryIcon as any} size={16} color={colors.mutedForeground} />
              <View style={{ flex: 1 }}>
                <Text style={s.scenarioSituation}>{sc.situation}</Text>
                <Text style={s.scenarioPrompt} numberOfLines={1}>{sc.prompt}</Text>
              </View>
            </View>
            <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        ))}
      </View>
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
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: "Inter_400Regular",
      letterSpacing: 0.3,
    },
    headerTitle: {
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginTop: 2,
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
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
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
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: "rgba(255,255,255,0.6)",
      marginBottom: 4,
    },
    dailyPrompt: {
      fontSize: 17,
      fontFamily: "Inter_600SemiBold",
      color: "#fff",
      lineHeight: 24,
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
    startButton: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: colors.radius,
      paddingVertical: 16,
    },
    startButtonText: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.primaryForeground,
    },
    levelRow: {
      flexDirection: "row",
      paddingHorizontal: 20,
      gap: 8,
    },
    levelChip: {
      flex: 1,
      paddingVertical: 10,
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
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    levelChipTextActive: {
      color: colors.primary,
      fontFamily: "Inter_600SemiBold",
    },
    categoryCard: {
      width: 88,
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 14,
      alignItems: "center",
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    categoryIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    categoryLabel: {
      fontSize: 11,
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
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
      marginBottom: 2,
    },
    scenarioPrompt: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
  });
