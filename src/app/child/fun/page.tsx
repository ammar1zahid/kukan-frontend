"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import SpinWheel from "@/components/fun/SpinWheel";
import BrainArcade from "@/components/fun/BrainArcade";
import LearningBuddy from "@/components/fun/LearningBuddy";
import TreasureHunt from "@/components/fun/TreasureHunt";
import StoryQuest from "@/components/StoryQuest";
import ChallengeArena from "@/components/ChallengeArena";
import { useAuth } from "@/context/AuthContext";

type Tab = "hub" | "spin" | "arcade" | "buddy" | "treasure" | "stories" | "arena";

const TABS = [
  { id: "hub" as const, label: "Fun Zone", emoji: "🎪", color: "from-kk-primary to-kk-secondary" },
  { id: "spin" as const, label: "Spin Wheel", emoji: "🎡", color: "from-pink-400 to-rose-500" },
  { id: "arcade" as const, label: "Brain Arcade", emoji: "🧠", color: "from-blue-400 to-indigo-500" },
  { id: "buddy" as const, label: "My Buddy", emoji: "🐾", color: "from-amber-400 to-orange-500" },
  { id: "treasure" as const, label: "Treasure Hunt", emoji: "🗺️", color: "from-emerald-400 to-teal-500" },
  { id: "stories" as const, label: "Story Quest", emoji: "📖", color: "from-violet-400 to-purple-500" },
  { id: "arena" as const, label: "Arena", emoji: "⚔️", color: "from-red-400 to-rose-600" },
];

export default function FunZonePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("hub");
  const [bonusXP, setBonusXP] = useState(0);
  const [xpToast, setXpToast] = useState<{ xp: number; label: string } | null>(null);

  const showXPToast = useCallback((xp: number, label: string) => {
    setBonusXP((prev) => prev + xp);
    setXpToast({ xp, label });
    setTimeout(() => setXpToast(null), 2500);
  }, []);

  const totalXP = (user?.xp || 0) + bonusXP;

  return (
    <div className="pb-24 lg:pb-8">
      {/* XP Toast */}
      <AnimatePresence>
        {xpToast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-kk-primary to-kk-warning text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3"
          >
            <span className="text-2xl">⚡</span>
            <div>
              <p className="font-bold text-lg">+{xpToast.xp} XP</p>
              <p className="text-xs text-white/80">{xpToast.label}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fun Zone Header */}
      <div className="bg-gradient-to-br from-kk-primary via-kk-secondary to-kk-creative rounded-3xl p-6 lg:p-8 mb-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          {["🎮", "🎨", "🧩", "🎸", "⭐", "🌈", "🎯", "🎪"].map((emoji, i) => (
            <motion.span
              key={i}
              animate={{ y: [0, -20, 0], rotate: [0, 15, -15, 0] }}
              transition={{ duration: 3 + i * 0.7, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
              className="absolute text-2xl lg:text-3xl opacity-20"
              style={{ top: `${10 + (i % 3) * 30}%`, left: `${5 + i * 12}%` }}
            >
              {emoji}
            </motion.span>
          ))}
        </div>
        <div className="relative z-10">
          <h1 className="text-2xl lg:text-3xl font-black mb-2">🎪 Fun Zone</h1>
          <p className="text-white/80 text-sm lg:text-base">Play games, earn XP, and have fun learning!</p>
          <div className="mt-4 inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2">
            <span className="text-xl">⚡</span>
            <span className="font-bold text-lg">{totalXP} XP</span>
            {bonusXP > 0 && <span className="text-xs bg-white/30 px-2 py-0.5 rounded-full">+{bonusXP} today</span>}
          </div>
        </div>
      </div>

      {/* Activity Tabs — scrollable on mobile */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <motion.button
              key={tab.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl lg:rounded-2xl text-sm font-semibold whitespace-nowrap transition-all flex-shrink-0 ${
                active
                  ? `bg-gradient-to-r ${tab.color} text-white shadow-lg`
                  : "bg-white text-kk-text-secondary border border-kk-border hover:border-kk-primary hover:shadow-md"
              }`}
            >
              <span className="text-lg">{tab.emoji}</span>
              {tab.label}
            </motion.button>
          );
        })}
      </div>

      {/* Content Area */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.25 }}
        >
          {activeTab === "hub" && <HubView onSelect={setActiveTab} />}
          {activeTab === "spin" && <SpinWheel onReward={(xp, label) => showXPToast(xp, label)} />}
          {activeTab === "arcade" && <BrainArcade onXPEarned={(xp, game) => showXPToast(xp, game)} />}
          {activeTab === "buddy" && <LearningBuddy />}
          {activeTab === "treasure" && (
            <TreasureHunt
              completedTasks={user?.xp ? Math.floor(user.xp / 10) : 3}
              onChestOpen={(xp) => showXPToast(xp, "Treasure Chest")}
            />
          )}
          {activeTab === "stories" && (
            <StoryQuest onXPGain={(xp) => showXPToast(xp, "Story Quest")} />
          )}
          {activeTab === "arena" && (
            <ChallengeArena
              onXPGain={(xp) => showXPToast(xp, "Challenge Arena")}
              childName={user?.name}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ─── Hub View: shows all activities as cards ───
function HubView({ onSelect }: { onSelect: (tab: Tab) => void }) {
  const activities = [
    {
      id: "spin" as const,
      name: "Daily Spin",
      emoji: "🎡",
      desc: "Spin the fortune wheel for bonus XP & mystery rewards!",
      gradient: "from-pink-100 to-rose-200",
      border: "border-pink-300",
      tag: "Daily",
      tagColor: "bg-pink-200 text-pink-700",
    },
    {
      id: "arcade" as const,
      name: "Brain Arcade",
      emoji: "🧠",
      desc: "Memory Flip, Math Blitz & Word Scramble — 3 brain-training mini-games!",
      gradient: "from-blue-100 to-indigo-200",
      border: "border-blue-300",
      tag: "3 Games",
      tagColor: "bg-blue-200 text-blue-700",
    },
    {
      id: "buddy" as const,
      name: "Learning Buddy",
      emoji: "🐾",
      desc: "Grow your virtual pet companion — it evolves as you learn! Feed, play & customize.",
      gradient: "from-amber-100 to-orange-200",
      border: "border-amber-300",
      tag: "Evolves!",
      tagColor: "bg-amber-200 text-amber-700",
    },
    {
      id: "treasure" as const,
      name: "Treasure Hunt",
      emoji: "🗺️",
      desc: "Collect map pieces by completing tasks — then unlock treasure chests for big XP!",
      gradient: "from-emerald-100 to-teal-200",
      border: "border-emerald-300",
      tag: "Adventure",
      tagColor: "bg-emerald-200 text-emerald-700",
    },
    {
      id: "stories" as const,
      name: "Story Quest",
      emoji: "📖",
      desc: "Embark on episodic adventures — explore space, dive deep, and travel through time!",
      gradient: "from-violet-100 to-purple-200",
      border: "border-violet-300",
      tag: "New!",
      tagColor: "bg-violet-200 text-violet-700",
    },
    {
      id: "arena" as const,
      name: "Challenge Arena",
      emoji: "⚔️",
      desc: "Battle brain opponents in timed quiz challenges — climb the leaderboard!",
      gradient: "from-red-100 to-rose-200",
      border: "border-red-300",
      tag: "PvP",
      tagColor: "bg-red-200 text-red-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
      {activities.map((activity, i) => (
        <motion.button
          key={activity.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          whileHover={{ scale: 1.02, y: -4 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect(activity.id)}
          className={`text-left p-5 lg:p-7 rounded-2xl lg:rounded-3xl bg-gradient-to-br ${activity.gradient} border-2 ${activity.border} hover:shadow-xl transition-all group`}
        >
          <div className="flex items-start justify-between mb-3">
            <motion.span
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
              className="text-4xl lg:text-5xl"
            >
              {activity.emoji}
            </motion.span>
            <span className={`text-[10px] lg:text-xs font-bold px-2 py-1 rounded-full ${activity.tagColor}`}>
              {activity.tag}
            </span>
          </div>
          <h3 className="text-lg lg:text-xl font-bold text-kk-text-primary mb-1 group-hover:text-kk-primary transition-colors">
            {activity.name}
          </h3>
          <p className="text-sm text-kk-text-secondary leading-relaxed">{activity.desc}</p>
          <div className="mt-4 flex items-center gap-1 text-sm font-medium text-kk-primary opacity-0 group-hover:opacity-100 transition-opacity">
            Play now <span className="text-lg">→</span>
          </div>
        </motion.button>
      ))}
    </div>
  );
}
