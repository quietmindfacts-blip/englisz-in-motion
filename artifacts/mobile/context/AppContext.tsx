import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Level = "beginner" | "intermediate" | "advanced";

export interface SessionHistory {
  id: string;
  date: string;
  scenario: string;
  userAnswer: string;
  correctedSentence: string;
  score: number;
  xpGained: number;
  level: Level;
}

interface AppState {
  level: Level;
  xp: number;
  streak: number;
  lastSessionDate: string | null;
  totalSessions: number;
  history: SessionHistory[];
}

interface AppContextValue extends AppState {
  setLevel: (level: Level) => void;
  addSession: (session: Omit<SessionHistory, "id" | "date">) => void;
  getLevelLabel: (level: Level) => string;
  currentLevel: number;
  xpToNextLevel: number;
  xpProgress: number;
}

const STORAGE_KEY = "eim_app_state";

const defaultState: AppState = {
  level: "beginner",
  xp: 0,
  streak: 0,
  lastSessionDate: null,
  totalSessions: 0,
  history: [],
};

const AppContext = createContext<AppContextValue | null>(null);

function calcLevel(xp: number): number {
  return Math.floor(xp / 200) + 1;
}

function calcXpToNextLevel(xp: number): number {
  const current = calcLevel(xp);
  return current * 200 - xp;
}

function calcXpProgress(xp: number): number {
  const xpInCurrentLevel = xp % 200;
  return xpInCurrentLevel / 200;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as AppState;
          setState(saved);
        } catch {
          // ignore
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

  const setLevel = useCallback((level: Level) => {
    setState((prev) => ({ ...prev, level }));
  }, []);

  const addSession = useCallback(
    (session: Omit<SessionHistory, "id" | "date">) => {
      const today = new Date().toISOString().split("T")[0] ?? "";
      setState((prev) => {
        const lastDate = prev.lastSessionDate;
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr =
          yesterday.toISOString().split("T")[0] ?? "";

        let newStreak = prev.streak;
        if (lastDate === today) {
          // already played today
        } else if (lastDate === yesterdayStr) {
          newStreak = prev.streak + 1;
        } else {
          newStreak = 1;
        }

        const newEntry: SessionHistory = {
          ...session,
          id:
            Date.now().toString() +
            Math.random().toString(36).substring(2, 9),
          date: new Date().toISOString(),
        };

        return {
          ...prev,
          xp: prev.xp + session.xpGained,
          streak: newStreak,
          lastSessionDate: today,
          totalSessions: prev.totalSessions + 1,
          history: [newEntry, ...prev.history].slice(0, 100),
        };
      });
    },
    []
  );

  const getLevelLabel = (level: Level): string => {
    switch (level) {
      case "beginner":
        return "Beginner";
      case "intermediate":
        return "Intermediate";
      case "advanced":
        return "Advanced";
    }
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        setLevel,
        addSession,
        getLevelLabel,
        currentLevel: calcLevel(state.xp),
        xpToNextLevel: calcXpToNextLevel(state.xp),
        xpProgress: calcXpProgress(state.xp),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
