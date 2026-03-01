"use client";

import React, { useState, useEffect } from "react";
import type { User } from "@/types";
import { useAuth } from "@/context/AuthContext";
import TaskList from "@/components/TaskList";
import XPAnimator from "@/components/XPAnimator";
import DailyChallenge from "@/components/DailyChallenge";
import StreakRewards from "@/components/StreakRewards";
import { motion, AnimatePresence } from "framer-motion";

/* ── Daily motivational tips ── */
const tips = [
  { emoji: "💡", text: "Take your time — careful answers earn more XP!" },
  { emoji: "🧠", text: "Practice makes your brain grow stronger every day." },
  { emoji: "🌟", text: "Try different task types to unlock special badges!" },
  { emoji: "🎯", text: "Focus on one question at a time. You got this!" },
  { emoji: "🚀", text: "Every task you complete brings you closer to the next level!" },
  { emoji: "🔥", text: "Keep your streak alive — log in tomorrow too!" },
];

export default function ChildTasksPage() {
  const { user, setUser } = useAuth();
  const [bonusXP, setBonusXP] = useState(0);
  const [showToast, setShowToast] = useState(false);
  const [lastGain, setLastGain] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [tipIdx] = useState(() => Math.floor(Math.random() * tips.length));
  const tip = tips[tipIdx];

  // Auto-dismiss XP toast
  useEffect(() => {
    if (showToast) {
      const t = setTimeout(() => setShowToast(false), 2500);
      return () => clearTimeout(t);
    }
  }, [showToast, lastGain]);

  if (!user) return null;

  const currentXP = (user.xp || 0) + bonusXP;
  const level = user.level || 1;
  const streak = user.streak_days || 0;

  function handleXPGain(xp: number) {
    setBonusXP((prev) => prev + xp);
    setLastGain(xp);
    setShowToast(true);
    setCompletedCount((c) => c + 1);
    if (user) setUser({ ...user, xp: (user.xp || 0) + xp } as User);
  }

  return (
    <div className="space-y-6">

      {/* ════════════════════════════════════════
          ROW 1 — Hero Stats Banner
         ════════════════════════════════════════ */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl lg:rounded-3xl bg-gradient-to-r from-kk-primary via-pink-500 to-kk-secondary p-5 lg:p-7 text-white shadow-lg"
      >
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-12 translate-x-12" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-10 -translate-x-10" />
        <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white/5 rounded-full" />

        <div className="relative">
          {/* Top row: greeting + XP */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <h1 className="text-xl lg:text-2xl font-black">
                Ready to learn, {user.name}? 🚀
              </h1>
              <p className="text-sm text-white/80 mt-0.5">
                {completedCount > 0
                  ? `${completedCount} task${completedCount > 1 ? "s" : ""} crushed today — keep going!`
                  : "Complete tasks to earn XP and level up!"}
              </p>
            </div>
            <div className="flex-shrink-0">
              <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-5 py-3">
                <XPAnimator xp={currentXP} level={level} />
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Total XP", value: String(currentXP), icon: "⭐", bg: "bg-white/15" },
              { label: "Level", value: `${level}`, icon: "🏅", bg: "bg-white/15" },
              { label: "Streak", value: `${streak} day${streak !== 1 ? "s" : ""}`, icon: "🔥", bg: "bg-white/15" },
              { label: "Done Today", value: String(completedCount), icon: "✅", bg: "bg-white/15" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ scale: 1.03 }}
                className={`${stat.bg} backdrop-blur-sm rounded-xl p-3 text-center`}
              >
                <span className="text-lg">{stat.icon}</span>
                <p className="text-lg lg:text-xl font-black mt-0.5">{stat.value}</p>
                <p className="text-[11px] text-white/70">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ════════════════════════════════════════
          ROW 2 — Daily Tip + Streak (compact row)
         ════════════════════════════════════════ */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Tip card */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="flex-1 flex items-center gap-3 p-4 rounded-2xl bg-white border border-gray-100 shadow-sm"
        >
          <span className="text-2xl flex-shrink-0">{tip.emoji}</span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-kk-text-muted uppercase tracking-wide">Tip of the day</p>
            <p className="text-sm text-kk-text-secondary leading-relaxed mt-0.5">{tip.text}</p>
          </div>
        </motion.div>

        {/* Streak card */}
        {streak > 0 && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="sm:w-56 flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-100 shadow-sm"
          >
            <motion.span
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-3xl flex-shrink-0"
            >
              🔥
            </motion.span>
            <div>
              <p className="text-sm font-bold text-orange-700">{streak} day streak!</p>
              <p className="text-xs text-orange-600/70">
                {streak >= 7 ? "Legendary! 🏆" : streak >= 3 ? "On fire!" : "Keep it up!"}
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* ════════════════════════════════════════
          ROW 2.5 — Streak Rewards & Daily Check-in
         ════════════════════════════════════════ */}
      <StreakRewards streakDays={streak} onXPGain={handleXPGain} />

      {/* ════════════════════════════════════════
          ROW 2.75 — Daily Challenge
         ════════════════════════════════════════ */}
      <DailyChallenge onXPGain={handleXPGain} />

      {/* ════════════════════════════════════════
          ROW 3 — Task Heading + Task List
         ════════════════════════════════════════ */}
      <div>
        <div className="mb-5">
          <motion.h2
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl lg:text-2xl font-black text-kk-text-primary flex items-center gap-2"
          >
            <span className="text-2xl">🎯</span> Today&apos;s Challenges
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-sm text-kk-text-muted mt-0.5"
          >
            Complete tasks to earn XP, level up, and grow your Learning Buddy!
          </motion.p>
        </div>

        <TaskList childId={user.id} onXPGain={handleXPGain} />
      </div>

      {/* ── XP Gain Toast ── */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed bottom-28 lg:top-20 lg:bottom-auto right-4 lg:right-8 z-50"
          >
            <div className="flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-kk-primary via-pink-500 to-kk-secondary text-white rounded-2xl font-bold shadow-2xl">
              <motion.span
                animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.3, 1] }}
                transition={{ duration: 0.6 }}
                className="text-xl"
              >
                ⭐
              </motion.span>
              <span className="text-base">+{lastGain} XP</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
