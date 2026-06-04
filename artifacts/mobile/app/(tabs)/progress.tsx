import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

export default function ProgressScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { xp, streak, totalSessions, currentLevel, xpProgress, history } = useApp();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const s = styles(colors);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={[s.header, { paddingTop: topPad + 16 }]}>
        <Text style={s.title}>Progress</Text>
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: bottomPad + 80 }}
        ListHeaderComponent={
          <>
            {/* Stats row */}
            <View style={s.statsRow}>
              <StatBox
                icon="zap"
                value={String(streak)}
                label="Day streak"
                color={colors.warning}
                colors={colors}
              />
              <StatBox
                icon="award"
                value={String(xp)}
                label="Total XP"
                color={colors.primary}
                colors={colors}
              />
              <StatBox
                icon="check-circle"
                value={String(totalSessions)}
                label="Sessions"
                color={colors.success}
                colors={colors}
              />
            </View>

            {/* Level card */}
            <View style={s.levelCard}>
              <View style={s.levelRow}>
                <Text style={s.levelLabel}>Level {currentLevel}</Text>
                <Text style={s.levelXp}>{xp} XP</Text>
              </View>
              <View style={s.track}>
                <View
                  style={[s.fill, { width: `${Math.round(xpProgress * 100)}%` }]}
                />
              </View>
              <Text style={s.levelHint}>
                {Math.round(xpProgress * 100)}% to Level {currentLevel + 1}
              </Text>
            </View>

            {history.length > 0 && (
              <Text style={s.sectionTitle}>Recent Sessions</Text>
            )}
          </>
        }
        ListEmptyComponent={
          <View style={s.empty}>
            <Feather name="inbox" size={40} color={colors.mutedForeground} />
            <Text style={s.emptyTitle}>No sessions yet</Text>
            <Text style={s.emptyText}>
              Complete your first session to see your progress here.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={s.historyCard}>
            <View style={s.historyTop}>
              <View style={s.scoreDot(item.score, colors)} />
              <Text style={s.historySituation} numberOfLines={1}>
                {item.scenario}
              </Text>
              <View style={s.xpBadge}>
                <Text style={s.xpBadgeText}>+{item.xpGained}</Text>
              </View>
            </View>
            <Text style={s.historyAnswer} numberOfLines={2}>
              "{item.userAnswer}"
            </Text>
            {item.correctedSentence !== item.userAnswer && (
              <Text style={s.historyCorrected} numberOfLines={1}>
                ✓ {item.correctedSentence}
              </Text>
            )}
            <View style={s.historyMeta}>
              <Text style={s.historyLevel}>{item.level}</Text>
              <Text style={s.historyDate}>
                {new Date(item.date).toLocaleDateString("pl-PL", {
                  day: "numeric",
                  month: "short",
                })}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

function StatBox({
  icon,
  value,
  label,
  color,
  colors,
}: {
  icon: string;
  value: string;
  label: string;
  color: string;
  colors: any;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.card,
        borderRadius: colors.radius,
        padding: 14,
        alignItems: "center",
        borderWidth: 1,
        borderColor: colors.border,
        gap: 6,
      }}
    >
      <Feather name={icon as any} size={20} color={color} />
      <Text
        style={{
          fontSize: 22,
          fontFamily: "Inter_700Bold",
          color: colors.foreground,
        }}
      >
        {value}
      </Text>
      <Text
        style={{
          fontSize: 11,
          fontFamily: "Inter_400Regular",
          color: colors.mutedForeground,
          textAlign: "center",
        }}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    statsRow: {
      flexDirection: "row",
      gap: 10,
      marginTop: 20,
      marginBottom: 16,
    },
    levelCard: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 24,
    },
    levelRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 10,
    },
    levelLabel: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    levelXp: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.primary,
    },
    track: {
      height: 8,
      backgroundColor: colors.muted,
      borderRadius: 4,
      overflow: "hidden",
      marginBottom: 8,
    },
    fill: {
      height: 8,
      backgroundColor: colors.primary,
      borderRadius: 4,
    },
    levelHint: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    sectionTitle: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 12,
    },
    historyCard: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 6,
    },
    historyTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    scoreDot: (score: number, c: any) => ({
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor:
        score >= 8 ? c.success : score >= 5 ? c.warning : c.destructive,
      flexShrink: 0,
    }),
    historySituation: {
      flex: 1,
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
    },
    xpBadge: {
      backgroundColor: colors.successLight,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    xpBadgeText: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: colors.success,
    },
    historyAnswer: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      fontStyle: "italic",
      lineHeight: 18,
    },
    historyCorrected: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.success,
      lineHeight: 17,
    },
    historyMeta: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 2,
    },
    historyLevel: {
      fontSize: 11,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textTransform: "capitalize",
    },
    historyDate: {
      fontSize: 11,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    empty: {
      alignItems: "center",
      paddingVertical: 60,
      gap: 12,
    },
    emptyTitle: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    emptyText: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: 20,
      maxWidth: 240,
    },
  });
