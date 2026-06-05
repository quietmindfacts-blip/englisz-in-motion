import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface WeakWord {
  word: string;
  translation: string;
  category: string;
  timesWrong: number;
  correctInARow: number;
  lastSeen: string;
}

interface VocabState {
  weakWords: WeakWord[];
}

interface VocabContextValue extends VocabState {
  addWeakWord: (word: string, translation: string, category: string) => void;
  markKnown: (word: string) => void;
  markStillLearning: (word: string) => void;
}

const STORAGE_KEY = "eim_vocab_state";
const defaultState: VocabState = { weakWords: [] };

const VocabContext = createContext<VocabContextValue | null>(null);

export function VocabularyProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<VocabState>(defaultState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          setState(JSON.parse(raw) as VocabState);
        } catch {
          // ignore corrupt data
        }
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, loaded]);

  const addWeakWord = useCallback(
    (word: string, translation: string, category: string) => {
      setState((prev) => {
        const exists = prev.weakWords.find((w) => w.word === word);
        if (exists) {
          return {
            weakWords: prev.weakWords.map((w) =>
              w.word === word
                ? {
                    ...w,
                    timesWrong: w.timesWrong + 1,
                    correctInARow: 0,
                    lastSeen: new Date().toISOString(),
                  }
                : w
            ),
          };
        }
        return {
          weakWords: [
            ...prev.weakWords,
            {
              word,
              translation,
              category,
              timesWrong: 1,
              correctInARow: 0,
              lastSeen: new Date().toISOString(),
            },
          ],
        };
      });
    },
    []
  );

  const markKnown = useCallback((word: string) => {
    setState((prev) => {
      const updated = prev.weakWords.map((w) => {
        if (w.word !== word) return w;
        return { ...w, correctInARow: w.correctInARow + 1, lastSeen: new Date().toISOString() };
      });
      // Remove after 3 correct in a row
      return { weakWords: updated.filter((w) => w.correctInARow < 3) };
    });
  }, []);

  const markStillLearning = useCallback((word: string) => {
    setState((prev) => ({
      weakWords: prev.weakWords.map((w) =>
        w.word === word
          ? {
              ...w,
              timesWrong: w.timesWrong + 1,
              correctInARow: 0,
              lastSeen: new Date().toISOString(),
            }
          : w
      ),
    }));
  }, []);

  return (
    <VocabContext.Provider value={{ ...state, addWeakWord, markKnown, markStillLearning }}>
      {children}
    </VocabContext.Provider>
  );
}

export function useVocabulary(): VocabContextValue {
  const ctx = useContext(VocabContext);
  if (!ctx) throw new Error("useVocabulary must be used within VocabularyProvider");
  return ctx;
}
