"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getBuddyState as fetchBuddyState,
  updateBuddyState as patchBuddyState,
  addBuddyDiary,
  feedBuddyApi,
  playWithBuddyApi,
} from "@/services/api";

/* ── Evolution stages ── */
export const BUDDY_STAGES = [
  { name: "Egg", emoji: "🥚", minXP: 0, bg: "from-amber-50 to-yellow-100", desc: "Warming up... almost hatching!", personality: "shy" },
  { name: "Baby Spark", emoji: "🐣", minXP: 50, bg: "from-yellow-50 to-orange-100", desc: "A curious little learner!", personality: "curious" },
  { name: "Learner Fox", emoji: "🦊", minXP: 200, bg: "from-orange-50 to-red-100", desc: "Quick and clever!", personality: "playful" },
  { name: "Smart Owl", emoji: "🦉", minXP: 500, bg: "from-purple-50 to-indigo-100", desc: "Wise beyond years!", personality: "wise" },
  { name: "Star Dragon", emoji: "🐉", minXP: 1000, bg: "from-indigo-50 to-blue-100", desc: "Legendary brain power!", personality: "brave" },
  { name: "Cosmic Phoenix", emoji: "🔥", minXP: 2000, bg: "from-red-50 to-pink-100", desc: "Unstoppable genius!", personality: "legendary" },
];

/* ── Mood system ── */
export type BuddyMood = "happy" | "excited" | "thinking" | "sleepy" | "cheering" | "sad" | "proud" | "hungry";

export const MOOD_EMOJIS: Record<BuddyMood, string> = {
  happy: "😊", excited: "🤩", thinking: "🤔", sleepy: "😴",
  cheering: "🥳", sad: "😢", proud: "😎", hungry: "🤤",
};

export const MOOD_MESSAGES: Record<BuddyMood, string[]> = {
  happy: ["I'm feeling great today!", "Let's learn something fun!", "What should we do next?"],
  excited: ["WOW! That was amazing!", "You're on fire! 🔥", "I'm SO proud of you!"],
  thinking: ["Hmm, let me think...", "I wonder what's next?", "Tap me for a hint!"],
  sleepy: ["*yawn* Let's take a little break...", "Zzz... wake me for more learning!", "Maybe read me a story?"],
  cheering: ["YOU DID IT! 🎉🎉🎉", "INCREDIBLE! Let's goooo!", "You're the BEST learner ever!"],
  sad: ["I miss you... come learn with me!", "It's been a while... let's play!", "Don't forget about me! 🥺"],
  proud: ["Look how far we've come!", "We make such a great team!", "Brain power level: MAXIMUM! 🧠"],
  hungry: ["Feed me some knowledge! 📚", "I need brain food! 🍎", "Learn more to power me up!"],
};

/* ── Accessories ── */
export const BUDDY_ACCESSORIES = [
  { emoji: "🎩", name: "Top Hat", xpCost: 100, category: "head" },
  { emoji: "🎀", name: "Bow", xpCost: 75, category: "head" },
  { emoji: "👓", name: "Glasses", xpCost: 50, category: "face" },
  { emoji: "🌺", name: "Flower", xpCost: 60, category: "head" },
  { emoji: "⭐", name: "Star Badge", xpCost: 150, category: "body" },
  { emoji: "🎵", name: "Music Note", xpCost: 80, category: "body" },
  { emoji: "🦸", name: "Cape", xpCost: 200, category: "body" },
  { emoji: "👑", name: "Crown", xpCost: 300, category: "head" },
  { emoji: "🎭", name: "Mask", xpCost: 120, category: "face" },
  { emoji: "🧣", name: "Scarf", xpCost: 90, category: "body" },
  { emoji: "🎸", name: "Guitar", xpCost: 180, category: "toy" },
  { emoji: "🏀", name: "Ball", xpCost: 70, category: "toy" },
];

/* ── Habitat / Room themes ── */
export const BUDDY_HABITATS = [
  { id: "meadow", name: "Sunny Meadow", emoji: "🌻", bg: "from-green-100 to-yellow-50", cost: 0, elements: ["🌸", "🦋", "🌼", "🌈"] },
  { id: "ocean", name: "Ocean Cove", emoji: "🌊", bg: "from-blue-100 to-cyan-50", cost: 100, elements: ["🐚", "🦀", "🐠", "⛵"] },
  { id: "space", name: "Space Station", emoji: "🚀", bg: "from-indigo-100 to-purple-50", cost: 250, elements: ["🌙", "⭐", "🪐", "🛸"] },
  { id: "forest", name: "Magic Forest", emoji: "🌲", bg: "from-emerald-100 to-lime-50", cost: 150, elements: ["🍄", "🌿", "🦎", "🕯️"] },
  { id: "castle", name: "Crystal Castle", emoji: "🏰", bg: "from-pink-100 to-rose-50", cost: 400, elements: ["💎", "🗝️", "🪄", "✨"] },
];

/* ── Speech lines for task companion ── */
export const BUDDY_TASK_LINES = {
  start: ["You got this! 💪", "Let's solve it together!", "I believe in you! Go go go!", "Focus mode: ON! 🎯"],
  correct: ["YESSS! Nailed it! 🎉", "You're so smart! 🧠✨", "That's the right answer! Wooo!", "Brain power! 💥"],
  wrong: ["Don't worry, we'll get the next one!", "Mistakes help us learn! 📖", "Try again — I know you can do it!", "Almost! You're getting closer! 🌟"],
  hint: ["Hmm, think carefully... 🤔", "Read it once more — you'll see it!", "Take your time, no rush!", "Look at all the options first! 👀"],
  complete: ["AMAZING JOB! 🏆🎊", "We did it together! High five! ✋", "Another one down! You're a legend!", "XP in the bag! 💰"],
  timeout: ["Time's up, but that was a good try!", "We'll be faster next time! ⚡", "Practice makes perfect! 🌱"],
};

/* ── Diary entries ── */
export interface DiaryEntry {
  id: number;
  date: string;
  text: string;
  emoji: string;
  type: "task" | "evolution" | "milestone" | "play";
}

/* ── Full buddy state ── */
export interface BuddyState {
  name: string;
  totalXP: number;
  mood: BuddyMood;
  happiness: number; // 0-100
  energy: number; // 0-100
  hunger: number; // 0-100 (100 = full)
  ownedAccessories: string[];
  equippedAccessories: string[];
  currentHabitat: string;
  ownedHabitats: string[];
  diary: DiaryEntry[];
  tasksCompletedToday: number;
  totalTasksCompleted: number;
  lastFedTime: number;
  lastPlayedTime: number;
  createdAt: string;
  speechBubble: string | null;
  isVisible: boolean; // floating companion visibility
}

const defaultState: BuddyState = {
  name: "",
  totalXP: 0,
  mood: "happy",
  happiness: 70,
  energy: 80,
  hunger: 60,
  ownedAccessories: [],
  equippedAccessories: [],
  currentHabitat: "meadow",
  ownedHabitats: ["meadow"],
  diary: [],
  tasksCompletedToday: 0,
  totalTasksCompleted: 0,
  lastFedTime: 0,
  lastPlayedTime: 0,
  createdAt: new Date().toISOString(),
  speechBubble: null,
  isVisible: true,
};

/* ── Helpers ── */
export function getBuddyStage(xp: number) {
  let current = BUDDY_STAGES[0];
  for (const s of BUDDY_STAGES) {
    if (xp >= s.minXP) current = s;
  }
  return current;
}

export function getNextBuddyStage(xp: number) {
  for (const s of BUDDY_STAGES) {
    if (xp < s.minXP) return s;
  }
  return null;
}

/* ── Context ── */
interface BuddyContextType {
  buddy: BuddyState;
  stage: typeof BUDDY_STAGES[number];
  nextStage: typeof BUDDY_STAGES[number] | null;
  // Actions
  setBuddyName: (name: string) => void;
  feedBuddy: () => void;
  playWithBuddy: () => void;
  petBuddy: () => void;
  addXP: (amount: number) => void;
  buyAccessory: (name: string) => boolean;
  toggleAccessory: (name: string) => void;
  buyHabitat: (id: string) => boolean;
  setHabitat: (id: string) => void;
  addDiaryEntry: (text: string, emoji: string, type: DiaryEntry["type"]) => void;
  onTaskStart: () => void;
  onTaskCorrect: () => void;
  onTaskWrong: () => void;
  onTaskComplete: (xpEarned: number) => void;
  onTaskTimeout: () => void;
  getHint: () => void;
  showSpeech: (text: string, duration?: number) => void;
  dismissSpeech: () => void;
  toggleVisibility: () => void;
}

const BuddyContext = createContext<BuddyContextType | null>(null);

export function useBuddy() {
  const ctx = useContext(BuddyContext);
  if (!ctx) throw new Error("useBuddy must be used within BuddyProvider");
  return ctx;
}

const STORAGE_KEY = "kk-buddy-state";

function loadState(): BuddyState {
  if (typeof window === "undefined") return defaultState;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...defaultState, ...JSON.parse(saved) };
  } catch { /* ignore */ }
  return defaultState;
}

function saveState(state: BuddyState) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

/** Merge backend BuddyState fields into local state */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mergeBackendState(local: BuddyState, remote: any): BuddyState {
  if (!remote) return local;
  return {
    ...local,
    totalXP: remote.totalXP ?? local.totalXP,
    mood: remote.mood ?? local.mood,
    happiness: remote.happiness ?? local.happiness,
    energy: remote.energy ?? local.energy,
    hunger: remote.hunger ?? local.hunger,
    ownedAccessories: remote.ownedAccessories ?? local.ownedAccessories,
    equippedAccessories: remote.equippedAccessories ?? local.equippedAccessories,
    currentHabitat: remote.currentHabitat ?? local.currentHabitat,
    ownedHabitats: remote.ownedHabitats ?? local.ownedHabitats,
    tasksCompletedToday: remote.tasksCompletedToday ?? local.tasksCompletedToday,
    lastFedTime: remote.lastFedTime ? new Date(remote.lastFedTime).getTime() : local.lastFedTime,
    lastPlayedTime: remote.lastPlayedTime ? new Date(remote.lastPlayedTime).getTime() : local.lastPlayedTime,
    diary: remote.diary?.length
      ? remote.diary.map((d: { date: string; entry: string }, i: number) => ({
          id: i,
          date: new Date(d.date).toLocaleString(),
          text: d.entry,
          emoji: "📝",
          type: "task" as const,
        }))
      : local.diary,
  };
}

export function BuddyProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [buddy, setBuddy] = useState<BuddyState>(loadState);
  const speechTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const childId = user?.role === "child" ? user.id : null;

  // Derive stage
  const stage = getBuddyStage(buddy.totalXP);
  const nextStage = getNextBuddyStage(buddy.totalXP);

  // Persist locally on change
  useEffect(() => { saveState(buddy); }, [buddy]);

  // Load from backend on mount / child change
  useEffect(() => {
    if (!childId) return;
    fetchBuddyState(childId)
      .then((remote) => {
        setBuddy((prev) => mergeBackendState(prev, remote));
      })
      .catch(() => { /* offline or no buddy yet — use local */ });
  }, [childId]);

  // Debounced sync to backend: after any local change, push key fields to backend
  useEffect(() => {
    if (!childId) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      patchBuddyState(childId, {
        mood: buddy.mood,
        happiness: buddy.happiness,
        energy: buddy.energy,
        hunger: buddy.hunger,
        ownedAccessories: buddy.ownedAccessories,
        equippedAccessories: buddy.equippedAccessories,
        currentHabitat: buddy.currentHabitat,
        ownedHabitats: buddy.ownedHabitats,
        tasksCompletedToday: buddy.tasksCompletedToday,
      }).catch(() => { /* silent: offline fallback */ });
    }, 3000); // debounce 3s
    return () => { if (syncTimer.current) clearTimeout(syncTimer.current); };
  }, [childId, buddy.mood, buddy.happiness, buddy.energy, buddy.hunger,
      buddy.ownedAccessories, buddy.equippedAccessories,
      buddy.currentHabitat, buddy.ownedHabitats, buddy.tasksCompletedToday]);

  // Mood engine: auto-update mood based on stats
  useEffect(() => {
    const interval = setInterval(() => {
      setBuddy((b) => {
        let newMood: BuddyMood = b.mood;
        const hoursSinceFed = (Date.now() - b.lastFedTime) / 3600000;
        const hoursSincePlayed = (Date.now() - b.lastPlayedTime) / 3600000;

        // Gradual stat decay
        const newEnergy = Math.max(0, b.energy - 0.5);
        const newHunger = Math.max(0, b.hunger - 0.3);
        const newHappiness = Math.max(0, b.happiness - 0.2);

        if (newHunger < 20) newMood = "hungry";
        else if (newEnergy < 20) newMood = "sleepy";
        else if (hoursSincePlayed > 3 && hoursSinceFed > 3) newMood = "sad";
        else if (b.happiness > 80) newMood = "happy";
        else newMood = "thinking";

        // Only update if something changed
        if (
          newMood === b.mood &&
          Math.abs(newEnergy - b.energy) < 0.1 &&
          Math.abs(newHunger - b.hunger) < 0.1 &&
          Math.abs(newHappiness - b.happiness) < 0.1
        ) return b;

        return { ...b, mood: newMood, energy: newEnergy, hunger: newHunger, happiness: newHappiness };
      });
    }, 60000); // Every minute
    return () => clearInterval(interval);
  }, []);

  const showSpeech = useCallback((text: string, duration = 3000) => {
    if (speechTimer.current) clearTimeout(speechTimer.current);
    setBuddy((b) => ({ ...b, speechBubble: text }));
    speechTimer.current = setTimeout(() => {
      setBuddy((b) => ({ ...b, speechBubble: null }));
    }, duration);
  }, []);

  const dismissSpeech = useCallback(() => {
    if (speechTimer.current) clearTimeout(speechTimer.current);
    setBuddy((b) => ({ ...b, speechBubble: null }));
  }, []);

  const randomLine = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];

  const setBuddyName = useCallback((name: string) => {
    setBuddy((b) => ({ ...b, name }));
  }, []);

  const feedBuddy = useCallback(() => {
    setBuddy((b) => ({
      ...b,
      hunger: Math.min(100, b.hunger + 30),
      happiness: Math.min(100, b.happiness + 10),
      lastFedTime: Date.now(),
      mood: "happy" as BuddyMood,
    }));
    showSpeech("Yummy! That was delicious! 😋", 2500);
    if (childId) feedBuddyApi(childId).catch(() => {});
  }, [showSpeech, childId]);

  const playWithBuddy = useCallback(() => {
    setBuddy((b) => ({
      ...b,
      happiness: Math.min(100, b.happiness + 25),
      energy: Math.max(0, b.energy - 10),
      lastPlayedTime: Date.now(),
      mood: "excited" as BuddyMood,
    }));
    showSpeech("Wheee! That was so fun! 🎉", 2500);
    if (childId) playWithBuddyApi(childId).catch(() => {});
  }, [showSpeech, childId]);

  const petBuddy = useCallback(() => {
    setBuddy((b) => ({
      ...b,
      happiness: Math.min(100, b.happiness + 5),
      mood: "happy" as BuddyMood,
    }));
    showSpeech("*purrs* I love you! 💕", 2000);
  }, [showSpeech]);

  const addXP = useCallback((amount: number) => {
    setBuddy((b) => {
      const newXP = b.totalXP + amount;
      const oldStage = getBuddyStage(b.totalXP);
      const newStage = getBuddyStage(newXP);
      const evolved = oldStage.name !== newStage.name;
      return {
        ...b,
        totalXP: newXP,
        energy: Math.min(100, b.energy + 5),
        happiness: Math.min(100, b.happiness + 10),
        ...(evolved ? { mood: "cheering" as BuddyMood } : {}),
      };
    });
  }, []);

  const buyAccessory = useCallback((name: string): boolean => {
    const acc = BUDDY_ACCESSORIES.find((a) => a.name === name);
    if (!acc) return false;
    let success = false;
    setBuddy((b) => {
      if (b.ownedAccessories.includes(name) || b.totalXP < acc.xpCost) return b;
      success = true;
      return { ...b, ownedAccessories: [...b.ownedAccessories, name], totalXP: b.totalXP - acc.xpCost };
    });
    return success;
  }, []);

  const toggleAccessory = useCallback((name: string) => {
    setBuddy((b) => ({
      ...b,
      equippedAccessories: b.equippedAccessories.includes(name)
        ? b.equippedAccessories.filter((n) => n !== name)
        : [...b.equippedAccessories, name],
    }));
  }, []);

  const buyHabitat = useCallback((id: string): boolean => {
    const hab = BUDDY_HABITATS.find((h) => h.id === id);
    if (!hab) return false;
    let success = false;
    setBuddy((b) => {
      if (b.ownedHabitats.includes(id) || b.totalXP < hab.cost) return b;
      success = true;
      return { ...b, ownedHabitats: [...b.ownedHabitats, id], totalXP: b.totalXP - hab.cost };
    });
    return success;
  }, []);

  const setHabitat = useCallback((id: string) => {
    setBuddy((b) => (b.ownedHabitats.includes(id) ? { ...b, currentHabitat: id } : b));
  }, []);

  const addDiaryEntry = useCallback((text: string, emoji: string, type: DiaryEntry["type"]) => {
    setBuddy((b) => ({
      ...b,
      diary: [
        { id: Date.now(), date: new Date().toLocaleString(), text, emoji, type },
        ...b.diary.slice(0, 49), // keep last 50
      ],
    }));
    if (childId) addBuddyDiary(childId, text).catch(() => {});
  }, [childId]);

  // ── Task companion actions ──
  const onTaskStart = useCallback(() => {
    const line = randomLine(BUDDY_TASK_LINES.start);
    showSpeech(line, 3000);
    setBuddy((b) => ({ ...b, mood: "excited" as BuddyMood }));
  }, [showSpeech]);

  const onTaskCorrect = useCallback(() => {
    const line = randomLine(BUDDY_TASK_LINES.correct);
    showSpeech(line, 3500);
    setBuddy((b) => ({
      ...b,
      mood: "cheering" as BuddyMood,
      happiness: Math.min(100, b.happiness + 15),
    }));
  }, [showSpeech]);

  const onTaskWrong = useCallback(() => {
    const line = randomLine(BUDDY_TASK_LINES.wrong);
    showSpeech(line, 3500);
    setBuddy((b) => ({ ...b, mood: "thinking" as BuddyMood }));
  }, [showSpeech]);

  const onTaskComplete = useCallback((xpEarned: number) => {
    const line = randomLine(BUDDY_TASK_LINES.complete);
    showSpeech(line, 4000);
    setBuddy((b) => ({
      ...b,
      mood: "cheering" as BuddyMood,
      happiness: Math.min(100, b.happiness + 20),
      energy: Math.min(100, b.energy + 5),
      tasksCompletedToday: b.tasksCompletedToday + 1,
      totalTasksCompleted: b.totalTasksCompleted + 1,
    }));
    addXP(xpEarned);
    addDiaryEntry(`Completed a task and earned ${xpEarned} XP! 🎉`, "🎯", "task");
  }, [showSpeech, addXP, addDiaryEntry]);

  const onTaskTimeout = useCallback(() => {
    const line = randomLine(BUDDY_TASK_LINES.timeout);
    showSpeech(line, 3000);
  }, [showSpeech]);

  const getHint = useCallback(() => {
    const line = randomLine(BUDDY_TASK_LINES.hint);
    showSpeech(line, 3000);
    setBuddy((b) => ({ ...b, mood: "thinking" as BuddyMood }));
  }, [showSpeech]);

  const toggleVisibility = useCallback(() => {
    setBuddy((b) => ({ ...b, isVisible: !b.isVisible }));
  }, []);

  return (
    <BuddyContext.Provider value={{
      buddy, stage, nextStage,
      setBuddyName, feedBuddy, playWithBuddy, petBuddy, addXP,
      buyAccessory, toggleAccessory, buyHabitat, setHabitat,
      addDiaryEntry, onTaskStart, onTaskCorrect, onTaskWrong,
      onTaskComplete, onTaskTimeout, getHint,
      showSpeech, dismissSpeech, toggleVisibility,
    }}>
      {children}
    </BuddyContext.Provider>
  );
}
