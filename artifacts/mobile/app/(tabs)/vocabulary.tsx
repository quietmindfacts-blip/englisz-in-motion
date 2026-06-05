import React, { useState, useMemo, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Animated,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { useVocabulary } from "@/context/VocabularyContext";
import { scenarioVocabulary, VOCAB_CATEGORIES, VocabWord } from "@/constants/vocabulary";

type MainTab = "all" | "weak";
type Mode = "browse" | "flashcard";

// ─── Flashcard ───────────────────────────────────────────────────────────────

function Flashcard({
  word,
  onKnown,
  onLearning,
  current,
  total,
}: {
  word: VocabWord & { timesWrong?: number };
  onKnown: () => void;
  onLearning: () => void;
  current: number;
  total: number;
}) {
  const colors = useColors();
  const [flipped, setFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;

  const frontInterp = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const backInterp = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ["180deg", "360deg"] });

  const flip = useCallback(() => {
    Animated.spring(flipAnim, {
      toValue: flipped ? 0 : 1,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
    setFlipped((v) => !v);
  }, [flipped, flipAnim]);

  const handleKnown = () => {
    setFlipped(false);
    flipAnim.setValue(0);
    onKnown();
  };

  const handleLearning = () => {
    setFlipped(false);
    flipAnim.setValue(0);
    onLearning();
  };

  const progress = total > 0 ? current / total : 0;

  return (
    <View style={{ flex: 1, paddingHorizontal: 24, paddingBottom: 32 }}>
      {/* Progress bar */}
      <View style={{ marginBottom: 24 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
            {current} / {total} cards
          </Text>
          <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.primary }}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
        <View style={{ height: 6, backgroundColor: colors.muted, borderRadius: 3, overflow: "hidden" }}>
          <View style={{ height: 6, width: `${progress * 100}%`, backgroundColor: colors.primary, borderRadius: 3 }} />
        </View>
      </View>

      {/* Card */}
      <TouchableOpacity onPress={flip} activeOpacity={0.9} style={{ flex: 1, marginBottom: 24 }}>
        {/* Front */}
        <Animated.View
          style={[
            styles_fc.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              backfaceVisibility: "hidden",
              transform: [{ rotateY: frontInterp }],
              position: "absolute",
              top: 0, left: 0, right: 0, bottom: 0,
            },
          ]}
        >
          <View style={{ alignItems: "center", flex: 1, justifyContent: "center", padding: 32 }}>
            {word.timesWrong !== undefined && word.timesWrong > 0 && (
              <View style={{
                backgroundColor: colors.warning + "20",
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 4,
                marginBottom: 20,
              }}>
                <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.warning }}>
                  missed {word.timesWrong}×
                </Text>
              </View>
            )}
            <Text style={{ fontSize: 32, fontFamily: "Inter_700Bold", color: colors.foreground, textAlign: "center", marginBottom: 12 }}>
              {word.word}
            </Text>
            <View style={{ backgroundColor: colors.muted, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}>
              <Text style={{ fontSize: 12, fontFamily: "Inter_500Medium", color: colors.mutedForeground }}>
                {word.category}
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center", paddingBottom: 20 }}>
            tap to reveal
          </Text>
        </Animated.View>

        {/* Back */}
        <Animated.View
          style={[
            styles_fc.card,
            {
              backgroundColor: colors.primary + "08",
              borderColor: colors.primary + "30",
              backfaceVisibility: "hidden",
              transform: [{ rotateY: backInterp }],
              position: "absolute",
              top: 0, left: 0, right: 0, bottom: 0,
            },
          ]}
        >
          <View style={{ flex: 1, justifyContent: "center", padding: 32, gap: 20 }}>
            <Text style={{ fontSize: 13, fontFamily: "Inter_500Medium", color: colors.mutedForeground, textAlign: "center" }}>
              Polish translation
            </Text>
            <Text style={{ fontSize: 26, fontFamily: "Inter_700Bold", color: colors.primary, textAlign: "center" }}>
              {word.translation}
            </Text>
            <View style={{ backgroundColor: colors.muted, borderRadius: 10, padding: 14 }}>
              <Text style={{ fontSize: 11, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 }}>
                Example
              </Text>
              <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.foreground, lineHeight: 20, fontStyle: "italic" }}>
                "{word.example}"
              </Text>
            </View>
          </View>
        </Animated.View>
      </TouchableOpacity>

      {/* Buttons */}
      <View style={{ flexDirection: "row", gap: 12 }}>
        <TouchableOpacity
          onPress={handleLearning}
          activeOpacity={0.85}
          style={{
            flex: 1,
            backgroundColor: colors.warning + "18",
            borderRadius: 14,
            paddingVertical: 16,
            alignItems: "center",
            borderWidth: 1,
            borderColor: colors.warning + "40",
          }}
        >
          <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.warning }}>
            Still learning ✗
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleKnown}
          activeOpacity={0.85}
          style={{
            flex: 1,
            backgroundColor: colors.success + "18",
            borderRadius: 14,
            paddingVertical: 16,
            alignItems: "center",
            borderWidth: 1,
            borderColor: colors.success + "40",
          }}
        >
          <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.success }}>
            I knew it ✓
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles_fc = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1.5,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
});

// ─── Word Row ─────────────────────────────────────────────────────────────────

function WordRow({
  item,
  colors,
  timesWrong,
}: {
  item: VocabWord;
  colors: any;
  timesWrong?: number;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity
      onPress={() => setExpanded((v) => !v)}
      activeOpacity={0.75}
      style={{
        backgroundColor: colors.card,
        borderRadius: 12,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 3 }}>
            <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
              {item.word}
            </Text>
            {timesWrong !== undefined && timesWrong > 0 && (
              <View style={{ backgroundColor: colors.warning + "20", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                <Text style={{ fontSize: 10, fontFamily: "Inter_600SemiBold", color: colors.warning }}>
                  ×{timesWrong}
                </Text>
              </View>
            )}
          </View>
          <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>
            {item.translation}
          </Text>
        </View>
        <View style={{ backgroundColor: colors.secondary, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
          <Text style={{ fontSize: 10, fontFamily: "Inter_500Medium", color: colors.secondaryForeground }}>
            {item.category}
          </Text>
        </View>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={16}
          color={colors.mutedForeground}
        />
      </View>
      {expanded && (
        <View style={{ marginTop: 10, backgroundColor: colors.muted, borderRadius: 8, padding: 12 }}>
          <Text style={{ fontSize: 11, fontFamily: "Inter_600SemiBold", color: colors.mutedForeground, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 4 }}>
            Example sentence
          </Text>
          <Text style={{ fontSize: 13, fontFamily: "Inter_400Regular", color: colors.foreground, lineHeight: 19, fontStyle: "italic" }}>
            "{item.example}"
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function VocabularyScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { weakWords, markKnown, markStillLearning } = useVocabulary();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const [mainTab, setMainTab] = useState<MainTab>("all");
  const [mode, setMode] = useState<Mode>("browse");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [done, setDone] = useState(false);

  // Build flashcard deck: weak words first, then remaining all words
  const flashcardDeck = useMemo(() => {
    const weakSet = new Set(weakWords.map((w) => w.word));
    const weakEnriched = weakWords
      .sort((a, b) => b.timesWrong - a.timesWrong)
      .map((w) => {
        const vocab = scenarioVocabulary.find((v) => v.word === w.word);
        return {
          ...(vocab ?? { word: w.word, translation: w.translation, category: w.category, scenarioId: "", example: "" }),
          timesWrong: w.timesWrong,
        };
      });
    const rest = scenarioVocabulary.filter((v) => !weakSet.has(v.word));
    return [...weakEnriched, ...rest];
  }, [weakWords]);

  const currentCard = flashcardDeck[flashcardIndex];

  const handleKnown = useCallback(() => {
    if (!currentCard) return;
    markKnown(currentCard.word);
    if (flashcardIndex + 1 >= flashcardDeck.length) {
      setDone(true);
    } else {
      setFlashcardIndex((i) => i + 1);
    }
  }, [currentCard, flashcardIndex, flashcardDeck.length, markKnown]);

  const handleLearning = useCallback(() => {
    if (!currentCard) return;
    markStillLearning(currentCard.word);
    if (flashcardIndex + 1 >= flashcardDeck.length) {
      setDone(true);
    } else {
      setFlashcardIndex((i) => i + 1);
    }
  }, [currentCard, flashcardIndex, flashcardDeck.length, markStillLearning]);

  const startFlashcards = useCallback(() => {
    setFlashcardIndex(0);
    setDone(false);
    setMode("flashcard");
  }, []);

  const exitFlashcards = useCallback(() => {
    setMode("browse");
    setDone(false);
    setFlashcardIndex(0);
  }, []);

  const filteredAll = useMemo(() => {
    if (!selectedCategory) return scenarioVocabulary;
    return scenarioVocabulary.filter((v) => v.category === selectedCategory);
  }, [selectedCategory]);

  const sortedWeak = useMemo(
    () => [...weakWords].sort((a, b) => b.timesWrong - a.timesWrong),
    [weakWords]
  );

  // ── Flashcard mode ──────────────────────────────────────────────────────────
  if (mode === "flashcard") {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ paddingTop: topPad + 12, paddingHorizontal: 20, paddingBottom: 16, flexDirection: "row", alignItems: "center", gap: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <TouchableOpacity onPress={exitFlashcards} activeOpacity={0.7}>
            <Feather name="x" size={22} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 17, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
            Flashcards
          </Text>
        </View>

        {done ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 20 }}>
            <Text style={{ fontSize: 48 }}>🎉</Text>
            <Text style={{ fontSize: 22, fontFamily: "Inter_700Bold", color: colors.foreground, textAlign: "center" }}>
              All done!
            </Text>
            <Text style={{ fontSize: 15, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center", lineHeight: 22 }}>
              You've gone through all {flashcardDeck.length} cards. Keep practising regularly!
            </Text>
            <TouchableOpacity
              onPress={() => { setFlashcardIndex(0); setDone(false); }}
              style={{ backgroundColor: colors.primary, borderRadius: 14, paddingHorizontal: 32, paddingVertical: 14, marginTop: 8 }}
              activeOpacity={0.85}
            >
              <Text style={{ fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" }}>Restart</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={exitFlashcards} activeOpacity={0.7}>
              <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground }}>Back to vocabulary</Text>
            </TouchableOpacity>
          </View>
        ) : currentCard ? (
          <Flashcard
            word={currentCard}
            onKnown={handleKnown}
            onLearning={handleLearning}
            current={flashcardIndex + 1}
            total={flashcardDeck.length}
          />
        ) : null}
      </View>
    );
  }

  // ── Browse mode ─────────────────────────────────────────────────────────────
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{ paddingTop: topPad + 16, paddingHorizontal: 20, paddingBottom: 0, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <Text style={{ fontSize: 22, fontFamily: "Inter_700Bold", color: colors.foreground }}>
            Vocabulary
          </Text>
          <TouchableOpacity
            onPress={startFlashcards}
            activeOpacity={0.85}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: colors.primary,
              borderRadius: 10,
              paddingHorizontal: 14,
              paddingVertical: 8,
            }}
          >
            <Feather name="layers" size={14} color="#fff" />
            <Text style={{ fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" }}>
              Flashcards
            </Text>
          </TouchableOpacity>
        </View>

        {/* Main tabs */}
        <View style={{ flexDirection: "row", gap: 0 }}>
          {(["all", "weak"] as MainTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setMainTab(tab)}
              activeOpacity={0.7}
              style={{
                flex: 1,
                paddingVertical: 10,
                alignItems: "center",
                borderBottomWidth: 2,
                borderBottomColor: mainTab === tab ? colors.primary : "transparent",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text style={{
                  fontSize: 14,
                  fontFamily: mainTab === tab ? "Inter_600SemiBold" : "Inter_400Regular",
                  color: mainTab === tab ? colors.primary : colors.mutedForeground,
                }}>
                  {tab === "all" ? "All Words" : "Weak Words"}
                </Text>
                {tab === "weak" && weakWords.length > 0 && (
                  <View style={{ backgroundColor: colors.warning, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, minWidth: 20, alignItems: "center" }}>
                    <Text style={{ fontSize: 10, fontFamily: "Inter_700Bold", color: "#fff" }}>
                      {weakWords.length}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {mainTab === "all" ? (
        <>
          {/* Category filter chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 12, gap: 8 }}
          >
            <TouchableOpacity
              onPress={() => setSelectedCategory(null)}
              activeOpacity={0.7}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: selectedCategory === null ? colors.primary : colors.muted,
                borderWidth: 1,
                borderColor: selectedCategory === null ? colors.primary : colors.border,
              }}
            >
              <Text style={{
                fontSize: 13,
                fontFamily: "Inter_500Medium",
                color: selectedCategory === null ? "#fff" : colors.mutedForeground,
              }}>
                All
              </Text>
            </TouchableOpacity>
            {VOCAB_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => setSelectedCategory(selectedCategory === cat ? null : cat)}
                activeOpacity={0.7}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 6,
                  borderRadius: 20,
                  backgroundColor: selectedCategory === cat ? colors.primary : colors.muted,
                  borderWidth: 1,
                  borderColor: selectedCategory === cat ? colors.primary : colors.border,
                }}
              >
                <Text style={{
                  fontSize: 13,
                  fontFamily: "Inter_500Medium",
                  color: selectedCategory === cat ? "#fff" : colors.mutedForeground,
                }}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <FlatList
            data={filteredAll}
            keyExtractor={(item) => item.word}
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottomPad + 100 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const weak = weakWords.find((w) => w.word === item.word);
              return <WordRow item={item} colors={colors} timesWrong={weak?.timesWrong} />;
            }}
          />
        </>
      ) : (
        <FlatList
          data={sortedWeak}
          keyExtractor={(item) => item.word}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: bottomPad + 100 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ alignItems: "center", paddingVertical: 60, gap: 12 }}>
              <Text style={{ fontSize: 40 }}>🎯</Text>
              <Text style={{ fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.foreground }}>
                No weak words yet
              </Text>
              <Text style={{ fontSize: 14, fontFamily: "Inter_400Regular", color: colors.mutedForeground, textAlign: "center", lineHeight: 20, maxWidth: 240 }}>
                Words you struggle with during sessions will appear here.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const vocab = scenarioVocabulary.find((v) => v.word === item.word);
            const display: VocabWord = vocab ?? {
              word: item.word,
              translation: item.translation,
              category: item.category,
              scenarioId: "",
              example: "",
            };
            return (
              <WordRow
                item={display}
                colors={colors}
                timesWrong={item.timesWrong}
              />
            );
          }}
        />
      )}
    </View>
  );
}
