import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";

import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { CATEGORIES, getScenariosForCategory } from "@/constants/scenarios";

const CATEGORY_ICON_EMOJI: Record<string, string> = {
  navigation: "🚌",
  "shopping-bag": "🛍️",
  map: "✈️",
  coffee: "🍽️",
  heart: "❤️",
  activity: "💬",
  briefcase: "💼",
  "book-open": "📖",
  home: "🏠",
  globe: "🌍",
  music: "🎵",
  camera: "📷",
};

export default function CategoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const { level } = useApp();

  const category = CATEGORIES.find((c) => c.id === categoryId);
  const scenarios = getScenariosForCategory(categoryId ?? "");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const s = styles(colors);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Nav */}
      <View style={[s.nav, { paddingTop: topPad + 12 }]}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn} activeOpacity={0.7}>
          <Text style={{ fontSize: 22, color: colors.foreground }}>←</Text>
        </TouchableOpacity>
        <Text style={s.navTitle}>{category?.label ?? "Category"}</Text>
        <View style={{ width: 36 }} />
      </View>

      <FlatList
        data={scenarios}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingBottom: bottomPad + 20, gap: 12 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={s.subheading}>
            {scenarios.length} scenario{scenarios.length !== 1 ? "s" : ""} · {level}
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={s.card}
            activeOpacity={0.85}
            onPress={() =>
              router.push({ pathname: "/session", params: { scenarioId: item.id } })
            }
          >
            <View style={s.cardTop}>
              <View style={s.iconBox}>
                <Text style={{ fontSize: 18 }}>
                  {CATEGORY_ICON_EMOJI[item.categoryIcon] ?? "📌"}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.situation}>{item.title}</Text>
                <Text style={s.prompt} numberOfLines={2}>
                  {item.goal}
                </Text>
              </View>
              <Text style={{ fontSize: 18, color: colors.mutedForeground }}>›</Text>
            </View>
          </TouchableOpacity>
        )}
      />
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
    subheading: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginBottom: 8,
      textTransform: "capitalize",
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: colors.radius,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTop: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    iconBox: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.secondary,
      alignItems: "center",
      justifyContent: "center",
    },
    situation: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 3,
    },
    prompt: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      lineHeight: 18,
    },
  });
