"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getChildRewards, getRewards } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import type { Reward, ChildReward } from "@/types";

/* ═══════════════════════════════════════════════════════
   TIERED ACHIEVEMENT SYSTEM
   Each category has Bronze → Silver → Gold tiers
   + daily missions + seasonal challenges
   ═══════════════════════════════════════════════════════ */

type Tier = "bronze" | "silver" | "gold";

interface TieredMilestone {
  id: string;
  icon: string;
  category: "learning" | "streak" | "social" | "explorer";
  name: string;
  desc: string;
  tiers: { tier: Tier; requirement: number; reward: number }[];
  getValue: (xp: number, level: number, streak: number) => number;
}

const TIER_COLORS: Record<Tier, { bg: string; border: string; text: string; badge: string }> = {
  bronze: { bg: "bg-orange-50", border: "border-orange-300", text: "text-orange-700", badge: "bg-orange-200 text-orange-800" },
  silver: { bg: "bg-slate-50", border: "border-slate-400", text: "text-slate-600", badge: "bg-slate-200 text-slate-700" },
  gold: { bg: "bg-amber-50", border: "border-yellow-400", text: "text-yellow-700", badge: "bg-gradient-to-r from-yellow-300 to-amber-400 text-amber-900" },
};

const TIER_ICONS: Record<Tier, string> = { bronze: "🥉", silver: "🥈", gold: "🥇" };

const tieredMilestones: TieredMilestone[] = [
  {
    id: "xp_collector", icon: "⭐", category: "learning", name: "XP Collector",
    desc: "Earn total XP",
    tiers: [
      { tier: "bronze", requirement: 100, reward: 10 },
      { tier: "silver", requirement: 500, reward: 25 },
      { tier: "gold", requirement: 2000, reward: 100 },
    ],
    getValue: (xp) => xp,
  },
  {
    id: "level_climber", icon: "🏔️", category: "learning", name: "Level Climber",
    desc: "Reach higher levels",
    tiers: [
      { tier: "bronze", requirement: 3, reward: 15 },
      { tier: "silver", requirement: 7, reward: 40 },
      { tier: "gold", requirement: 15, reward: 120 },
    ],
    getValue: (_xp, level) => level,
  },
  {
    id: "fire_streak", icon: "🔥", category: "streak", name: "Fire Streak",
    desc: "Maintain daily streaks",
    tiers: [
      { tier: "bronze", requirement: 3, reward: 10 },
      { tier: "silver", requirement: 7, reward: 30 },
      { tier: "gold", requirement: 30, reward: 150 },
    ],
    getValue: (_xp, _lvl, streak) => streak,
  },
  {
    id: "brain_power", icon: "🧠", category: "learning", name: "Brain Power",
    desc: "Earn XP through challenges",
    tiers: [
      { tier: "bronze", requirement: 250, reward: 15 },
      { tier: "silver", requirement: 1000, reward: 50 },
      { tier: "gold", requirement: 5000, reward: 200 },
    ],
    getValue: (xp) => xp,
  },
  {
    id: "explorer", icon: "🗺️", category: "explorer", name: "World Explorer",
    desc: "Level up and discover",
    tiers: [
      { tier: "bronze", requirement: 2, reward: 10 },
      { tier: "silver", requirement: 5, reward: 25 },
      { tier: "gold", requirement: 10, reward: 80 },
    ],
    getValue: (_xp, level) => level,
  },
  {
    id: "consistent", icon: "📅", category: "streak", name: "Consistency King",
    desc: "Keep learning daily",
    tiers: [
      { tier: "bronze", requirement: 5, reward: 20 },
      { tier: "silver", requirement: 14, reward: 60 },
      { tier: "gold", requirement: 60, reward: 300 },
    ],
    getValue: (_xp, _lvl, streak) => streak,
  },
  {
    id: "rising_star", icon: "🌟", category: "learning", name: "Rising Star",
    desc: "Grow as a learner",
    tiers: [
      { tier: "bronze", requirement: 50, reward: 5 },
      { tier: "silver", requirement: 300, reward: 20 },
      { tier: "gold", requirement: 1500, reward: 75 },
    ],
    getValue: (xp) => xp,
  },
  {
    id: "dedicated", icon: "💎", category: "streak", name: "Diamond Focus",
    desc: "Stay dedicated",
    tiers: [
      { tier: "bronze", requirement: 10, reward: 30 },
      { tier: "silver", requirement: 21, reward: 70 },
      { tier: "gold", requirement: 90, reward: 500 },
    ],
    getValue: (_xp, _lvl, streak) => streak,
  },
];

/* Daily missions (reset daily via sessionStorage) */
const DAILY_MISSIONS = [
  { id: "dm_1", icon: "📝", name: "Task Master", desc: "Complete 3 tasks today", targetXP: 30 },
  { id: "dm_2", icon: "🎯", name: "Sharpshooter", desc: "Answer 5 questions correctly", targetXP: 50 },
  { id: "dm_3", icon: "🎮", name: "Game Time", desc: "Play a brain game", targetXP: 10 },
  { id: "dm_4", icon: "📚", name: "Knowledge Seeker", desc: "Explore a new topic", targetXP: 20 },
];

const CATEGORIES = [
  { id: "all", label: "All", emoji: "🏆" },
  { id: "learning", label: "Learning", emoji: "📚" },
  { id: "streak", label: "Streaks", emoji: "🔥" },
  { id: "explorer", label: "Explorer", emoji: "🗺️" },
  { id: "daily", label: "Daily", emoji: "📋" },
];

export default function AchievementsPage() {
  const { user } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [childRewards, setChildRewards] = useState<ChildReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedMilestone, setSelectedMilestone] = useState<TieredMilestone | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([getRewards(), getChildRewards(user.id)])
      .then(([r, cr]) => {
        setRewards(r);
        setChildRewards(cr);
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;

  const xp = user.xp || 0;
  const level = user.level || 1;
  const streak = user.streak_days || 0;

  function getHighestTier(m: TieredMilestone): { tier: Tier; next: Tier | null; progress: number } | null {
    const val = m.getValue(xp, level, streak);
    let highest: Tier | null = null;
    let nextTier: Tier | null = null;
    let progress = 0;

    for (let i = 0; i < m.tiers.length; i++) {
      const t = m.tiers[i];
      if (val >= t.requirement) {
        highest = t.tier;
        nextTier = m.tiers[i + 1]?.tier || null;
        progress = 100;
      } else {
        const prev = i > 0 ? m.tiers[i - 1].requirement : 0;
        progress = Math.round(((val - prev) / (t.requirement - prev)) * 100);
        nextTier = t.tier;
        break;
      }
    }
    return { tier: highest || "bronze", next: nextTier, progress: Math.max(0, Math.min(100, progress)) };
  }

  const totalTiers = tieredMilestones.length * 3;
  const earnedTiers = tieredMilestones.reduce((count, m) => {
    const val = m.getValue(xp, level, streak);
    return count + m.tiers.filter((t) => val >= t.requirement).length;
  }, 0);

  const filtered = activeCategory === "all"
    ? tieredMilestones
    : activeCategory === "daily"
    ? []
    : tieredMilestones.filter((m) => m.category === activeCategory);

  const badgeRewards = rewards.filter((r) => r.type === "badge");
  const earnedBadges = childRewards.filter(
    (cr) => cr.status === "unlocked" || cr.status === "approved"
  );

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-kk-surface-alt rounded w-48" />
        <div className="h-32 bg-kk-surface-alt rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-8 pb-24 lg:pb-8">
      {/* ── Header with stats ── */}
      <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl lg:rounded-3xl p-5 lg:p-7 text-white relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          {["🥉", "🥈", "🥇", "🏆", "⭐", "💎"].map((e, i) => (
            <motion.span
              key={i}
              animate={{ y: [0, -15, 0], rotate: [0, 10, -10, 0] }}
              transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.4 }}
              className="absolute text-2xl opacity-15"
              style={{ top: `${15 + (i % 3) * 25}%`, left: `${8 + i * 15}%` }}
            >
              {e}
            </motion.span>
          ))}
        </div>

        <div className="relative z-10">
          <h2 className="text-xl lg:text-2xl font-black mb-1">🏆 Achievements</h2>
          <p className="text-sm text-white/70 mb-4">Earn bronze, silver & gold tiers in every category!</p>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-2xl font-black">{earnedTiers}</p>
              <p className="text-[10px] text-white/70">of {totalTiers} tiers</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-2xl font-black">{Math.round((earnedTiers / totalTiers) * 100)}%</p>
              <p className="text-[10px] text-white/70">completion</p>
            </div>
            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-2xl font-black">{tieredMilestones.filter((m) => m.getValue(xp, level, streak) >= m.tiers[2].requirement).length}</p>
              <p className="text-[10px] text-white/70">gold tiers</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Category filters ── */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex-shrink-0 ${
              activeCategory === cat.id
                ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md"
                : "bg-white text-kk-text-secondary border border-kk-border hover:border-purple-300"
            }`}
          >
            <span>{cat.emoji}</span> {cat.label}
          </button>
        ))}
      </div>

      {/* ── Daily Missions ── */}
      {(activeCategory === "all" || activeCategory === "daily") && (
        <div>
          <h3 className="text-base lg:text-lg font-bold text-kk-text-primary mb-3 flex items-center gap-2">
            📋 Daily Missions
            <span className="text-[10px] font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Resets daily</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DAILY_MISSIONS.map((dm, i) => {
              const progress = Math.min(100, Math.round((xp / dm.targetXP) * 100));
              const done = progress >= 100;
              return (
                <motion.div
                  key={dm.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border-2 transition-all ${
                    done ? "bg-emerald-50 border-emerald-300" : "bg-white border-gray-200"
                  }`}
                >
                  <span className={`text-2xl ${done ? "" : "grayscale opacity-60"}`}>{dm.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-kk-text-primary">{dm.name}</p>
                    <p className="text-[10px] text-kk-text-muted">{dm.desc}</p>
                    <div className="mt-1.5 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${done ? "bg-emerald-500" : "bg-blue-400"}`}
                        style={{ width: `${Math.min(100, progress)}%` }}
                      />
                    </div>
                  </div>
                  {done ? (
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">✓ Done</span>
                  ) : (
                    <span className="text-[10px] text-kk-text-muted">{progress}%</span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Tiered Milestones ── */}
      {filtered.length > 0 && (
        <div>
          <h3 className="text-base lg:text-lg font-bold text-kk-text-primary mb-3">
            🎖️ Tiered Milestones
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 lg:gap-4">
            {filtered.map((m, i) => {
              const info = getHighestTier(m);
              const val = m.getValue(xp, level, streak);
              const hasAny = val >= m.tiers[0].requirement;
              const highestEarned = m.tiers.filter((t) => val >= t.requirement);
              const currentTierData = highestEarned.length > 0 ? highestEarned[highestEarned.length - 1] : null;
              const colors = currentTierData ? TIER_COLORS[currentTierData.tier] : { bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-600", badge: "bg-gray-200 text-gray-600" };

              return (
                <motion.button
                  key={m.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ scale: 1.02, y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedMilestone(m)}
                  className={`text-left p-4 rounded-2xl border-2 ${colors.border} ${colors.bg} transition-all hover:shadow-md`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className={`text-3xl ${hasAny ? "" : "grayscale opacity-40"}`}>{m.icon}</span>
                    <div className="flex gap-0.5">
                      {m.tiers.map((t) => (
                        <span key={t.tier} className={`text-sm ${val >= t.requirement ? "" : "grayscale opacity-30"}`}>
                          {TIER_ICONS[t.tier]}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="font-bold text-sm text-kk-text-primary">{m.name}</p>
                  <p className="text-[10px] text-kk-text-muted mb-2">{m.desc}</p>

                  {/* Progress bar to next tier */}
                  {info && (
                    <div>
                      <div className="w-full bg-gray-200/60 rounded-full h-1.5 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${info.progress}%` }}
                          transition={{ duration: 0.8 }}
                          className={`h-full rounded-full ${
                            currentTierData?.tier === "gold" ? "bg-yellow-400" :
                            currentTierData?.tier === "silver" ? "bg-slate-400" :
                            hasAny ? "bg-orange-400" : "bg-blue-400"
                          }`}
                        />
                      </div>
                      {currentTierData ? (
                        <span className={`inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${colors.badge}`}>
                          {TIER_ICONS[currentTierData.tier]} {currentTierData.tier.toUpperCase()}
                        </span>
                      ) : (
                        <span className="inline-block mt-2 text-[10px] text-kk-text-muted">{info.progress}% to {TIER_ICONS.bronze} Bronze</span>
                      )}
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Earned badges from Reward system ── */}
      {badgeRewards.length > 0 && (
        <div>
          <h3 className="text-base lg:text-lg font-bold text-kk-text-primary mb-3 lg:mb-4">
            🎗️ Earned Badges
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 lg:gap-4">
            {badgeRewards.map((r) => {
              const earned = earnedBadges.some((cr) => cr.reward_id === r.id);
              return (
                <motion.div
                  key={r.id}
                  whileHover={{ scale: 1.05 }}
                  className={`p-3 lg:p-4 rounded-2xl text-center border-2 transition-all cursor-default ${
                    earned
                      ? "bg-white border-kk-primary shadow-sm hover:shadow-md"
                      : "bg-kk-surface-alt border-kk-border opacity-50"
                  }`}
                >
                  <span className={`text-3xl lg:text-4xl block ${earned ? "" : "grayscale"}`}>
                    {r.icon}
                  </span>
                  <p className="text-[10px] lg:text-xs font-medium text-kk-text-primary mt-1">
                    {r.name}
                  </p>
                  {!earned && (
                    <p className="text-[10px] text-kk-text-muted">
                      {r.XP_required} XP
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Milestone detail modal ── */}
      <AnimatePresence>
        {selectedMilestone && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMilestone(null)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl"
            >
              <div className="text-center mb-5">
                <span className="text-5xl block mb-2">{selectedMilestone.icon}</span>
                <h3 className="text-xl font-black text-kk-text-primary">{selectedMilestone.name}</h3>
                <p className="text-sm text-kk-text-muted">{selectedMilestone.desc}</p>
              </div>
              <div className="space-y-3">
                {selectedMilestone.tiers.map((t) => {
                  const val = selectedMilestone.getValue(xp, level, streak);
                  const done = val >= t.requirement;
                  const pct = done ? 100 : Math.round((val / t.requirement) * 100);
                  const colors = TIER_COLORS[t.tier];
                  return (
                    <div key={t.tier} className={`p-3.5 rounded-xl border-2 ${done ? colors.border : "border-gray-200"} ${done ? colors.bg : "bg-gray-50"}`}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-sm flex items-center gap-1.5">
                          {TIER_ICONS[t.tier]} {t.tier.charAt(0).toUpperCase() + t.tier.slice(1)}
                        </span>
                        <span className={`text-xs font-semibold ${done ? "text-emerald-600" : "text-kk-text-muted"}`}>
                          {done ? "✓ Earned" : `${val}/${t.requirement}`}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            done ? "bg-emerald-400" : t.tier === "gold" ? "bg-yellow-400" : t.tier === "silver" ? "bg-slate-400" : "bg-orange-400"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="text-[10px] text-kk-text-muted mt-1">Reward: +{t.reward} XP</p>
                    </div>
                  );
                })}
              </div>
              <button
                onClick={() => setSelectedMilestone(null)}
                className="w-full mt-5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
