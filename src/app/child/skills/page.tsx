"use client";

import React from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

/* ═══════════════════════════════════════════════
   SKILL TREE — Visual skill mastery progression
   Each skill category has 5 tiers kids unlock
   by earning XP in that category.
   ═══════════════════════════════════════════════ */

interface SkillNode {
  tier: number;
  name: string;
  emoji: string;
  xpRequired: number;
  perk: string;
}

interface SkillBranch {
  id: string;
  name: string;
  emoji: string;
  gradient: string;
  lightBg: string;
  border: string;
  nodes: SkillNode[];
}

const SKILL_TREE: SkillBranch[] = [
  {
    id: "logic",
    name: "Logic",
    emoji: "🧩",
    gradient: "from-blue-500 to-indigo-600",
    lightBg: "from-blue-50 to-indigo-50",
    border: "border-blue-200",
    nodes: [
      { tier: 1, name: "Thinker", emoji: "💭", xpRequired: 50, perk: "Solve basic patterns" },
      { tier: 2, name: "Puzzler", emoji: "🧩", xpRequired: 150, perk: "Unlock logic hints" },
      { tier: 3, name: "Strategist", emoji: "♟️", xpRequired: 350, perk: "Advanced sequences" },
      { tier: 4, name: "Genius", emoji: "🎯", xpRequired: 600, perk: "Expert puzzles" },
      { tier: 5, name: "Master Mind", emoji: "🧠", xpRequired: 1000, perk: "Create your own puzzles!" },
    ],
  },
  {
    id: "math",
    name: "Math",
    emoji: "🔢",
    gradient: "from-pink-500 to-rose-600",
    lightBg: "from-pink-50 to-rose-50",
    border: "border-pink-200",
    nodes: [
      { tier: 1, name: "Counter", emoji: "🔢", xpRequired: 50, perk: "Basic addition" },
      { tier: 2, name: "Calculator", emoji: "🧮", xpRequired: 150, perk: "Unlock multiplication" },
      { tier: 3, name: "Mathematician", emoji: "📐", xpRequired: 350, perk: "Fractions & decimals" },
      { tier: 4, name: "Number Wizard", emoji: "🪄", xpRequired: 600, perk: "Word problems" },
      { tier: 5, name: "Math Legend", emoji: "👑", xpRequired: 1000, perk: "Challenge mode!" },
    ],
  },
  {
    id: "creative",
    name: "Creative",
    emoji: "🎨",
    gradient: "from-violet-500 to-purple-600",
    lightBg: "from-violet-50 to-purple-50",
    border: "border-violet-200",
    nodes: [
      { tier: 1, name: "Doodler", emoji: "✏️", xpRequired: 50, perk: "Color mixing" },
      { tier: 2, name: "Artist", emoji: "🎨", xpRequired: 150, perk: "Story starters" },
      { tier: 3, name: "Creator", emoji: "🌈", xpRequired: 350, perk: "Creative challenges" },
      { tier: 4, name: "Inventor", emoji: "💡", xpRequired: 600, perk: "Design quests" },
      { tier: 5, name: "Visionary", emoji: "🦋", xpRequired: 1000, perk: "Share creations!" },
    ],
  },
  {
    id: "language",
    name: "Language",
    emoji: "📝",
    gradient: "from-amber-500 to-orange-600",
    lightBg: "from-amber-50 to-orange-50",
    border: "border-amber-200",
    nodes: [
      { tier: 1, name: "Reader", emoji: "📖", xpRequired: 50, perk: "Word matching" },
      { tier: 2, name: "Writer", emoji: "✍️", xpRequired: 150, perk: "Sentence building" },
      { tier: 3, name: "Poet", emoji: "🎭", xpRequired: 350, perk: "Rhymes & riddles" },
      { tier: 4, name: "Storyteller", emoji: "📚", xpRequired: 600, perk: "Story quests" },
      { tier: 5, name: "Word Master", emoji: "🏆", xpRequired: 1000, perk: "Write adventures!" },
    ],
  },
  {
    id: "memory",
    name: "Memory",
    emoji: "🧠",
    gradient: "from-teal-500 to-cyan-600",
    lightBg: "from-teal-50 to-cyan-50",
    border: "border-teal-200",
    nodes: [
      { tier: 1, name: "Recorder", emoji: "📝", xpRequired: 50, perk: "3-item sequences" },
      { tier: 2, name: "Memorizer", emoji: "🧠", xpRequired: 150, perk: "5-item sequences" },
      { tier: 3, name: "Sharp Mind", emoji: "⚡", xpRequired: 350, perk: "Pattern memory" },
      { tier: 4, name: "Elephant", emoji: "🐘", xpRequired: 600, perk: "Speed memory" },
      { tier: 5, name: "Total Recall", emoji: "💎", xpRequired: 1000, perk: "Memory master!" },
    ],
  },
];

export default function SkillTreePage() {
  const { user } = useAuth();
  if (!user) return null;

  /* Simulated per-skill XP based on overall XP distribution */
  const totalXP = user.xp || 0;
  const skillXP: Record<string, number> = {
    logic: Math.round(totalXP * 0.22),
    math: Math.round(totalXP * 0.25),
    creative: Math.round(totalXP * 0.18),
    language: Math.round(totalXP * 0.15),
    memory: Math.round(totalXP * 0.20),
  };

  const totalTiers = SKILL_TREE.reduce((acc, branch) => {
    return acc + branch.nodes.filter((n) => (skillXP[branch.id] || 0) >= n.xpRequired).length;
  }, 0);
  const maxTiers = SKILL_TREE.length * 5;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-kk-text-primary flex items-center gap-2">
            🌳 Skill Tree
          </h2>
          <p className="text-sm text-kk-text-muted mt-0.5">
            Level up each skill to unlock new abilities!
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-full bg-kk-primary/10 text-sm font-bold text-kk-primary">
            ⭐ {totalXP} Total XP
          </div>
          <div className="px-4 py-2 rounded-full bg-emerald-50 text-sm font-bold text-emerald-700">
            🏅 {totalTiers}/{maxTiers} unlocked
          </div>
        </div>
      </div>

      {/* Overall progress */}
      <div className="bg-white rounded-2xl p-5 border border-kk-border shadow-sm">
        <div className="flex justify-between text-xs text-kk-text-muted mb-2">
          <span>Master Progress</span>
          <span className="font-bold text-kk-primary">{Math.round((totalTiers / maxTiers) * 100)}%</span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(totalTiers / maxTiers) * 100}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-kk-primary via-kk-secondary to-emerald-400"
          />
        </div>
      </div>

      {/* Skill branches */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
        {SKILL_TREE.map((branch, bi) => {
          const xp = skillXP[branch.id] || 0;
          const unlockedTier = branch.nodes.filter((n) => xp >= n.xpRequired).length;
          const currentNode = branch.nodes[Math.min(unlockedTier, branch.nodes.length - 1)];
          const nextNode = branch.nodes[unlockedTier] || null;
          const progressToNext = nextNode
            ? Math.min(((xp - (branch.nodes[unlockedTier - 1]?.xpRequired || 0)) / (nextNode.xpRequired - (branch.nodes[unlockedTier - 1]?.xpRequired || 0))) * 100, 100)
            : 100;

          return (
            <motion.div
              key={branch.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: bi * 0.08 }}
              className={`bg-gradient-to-br ${branch.lightBg} rounded-2xl lg:rounded-3xl border-2 ${branch.border} p-5 lg:p-6 shadow-sm hover:shadow-md transition-all`}
            >
              {/* Branch header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${branch.gradient} flex items-center justify-center text-2xl shadow-md`}>
                    {branch.emoji}
                  </div>
                  <div>
                    <h3 className="font-bold text-kk-text-primary">{branch.name}</h3>
                    <p className="text-xs text-kk-text-muted">
                      {unlockedTier === 5 ? "🏆 Mastered!" : `Tier ${unlockedTier}/5`}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-kk-text-primary">{xp} XP</p>
                  <p className="text-[10px] text-kk-text-muted">{currentNode.name}</p>
                </div>
              </div>

              {/* Tier nodes — visual tree */}
              <div className="space-y-2 mb-4">
                {branch.nodes.map((node, ni) => {
                  const unlocked = xp >= node.xpRequired;
                  const isCurrent = ni === unlockedTier - 1 || (unlockedTier === 0 && ni === 0);

                  return (
                    <motion.div
                      key={node.tier}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: bi * 0.08 + ni * 0.05 }}
                      className={`flex items-center gap-3 p-2.5 rounded-xl transition-all ${
                        unlocked
                          ? isCurrent ? `bg-white shadow-sm ring-2 ring-offset-1 ring-${branch.id === "logic" ? "blue" : branch.id === "math" ? "pink" : branch.id === "creative" ? "violet" : branch.id === "language" ? "amber" : "teal"}-300` : "bg-white/60"
                          : "opacity-40"
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0 ${
                        unlocked ? `bg-gradient-to-br ${branch.gradient} text-white shadow-sm` : "bg-gray-200 text-gray-400"
                      }`}>
                        {unlocked ? node.emoji : "🔒"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`text-xs font-bold ${unlocked ? "text-kk-text-primary" : "text-kk-text-muted"}`}>
                            {node.name}
                          </p>
                          {unlocked && (
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">✓</span>
                          )}
                        </div>
                        <p className="text-[10px] text-kk-text-muted truncate">{node.perk}</p>
                      </div>
                      <span className="text-[10px] font-medium text-kk-text-muted flex-shrink-0">
                        {node.xpRequired} XP
                      </span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Progress to next tier */}
              {nextNode && (
                <div>
                  <div className="flex justify-between text-[10px] text-kk-text-muted mb-1">
                    <span>Next: {nextNode.name}</span>
                    <span>{nextNode.xpRequired - xp} XP to go</span>
                  </div>
                  <div className="h-2 bg-white/80 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressToNext}%` }}
                      transition={{ duration: 0.8, delay: bi * 0.1 }}
                      className={`h-full rounded-full bg-gradient-to-r ${branch.gradient}`}
                    />
                  </div>
                </div>
              )}
              {!nextNode && (
                <div className="text-center py-2">
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">🏆 Fully Mastered!</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
