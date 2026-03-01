"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ═══════════════════════════════════════════════════════
   STREAK REWARDS — Daily login check-in + streak milestones
   Encourages kids to come back every day!
   ═══════════════════════════════════════════════════════ */

const STREAK_MILESTONES = [
  { days: 3, emoji: "🔥", label: "Hot Start!", xp: 20, color: "bg-orange-100 border-orange-300 text-orange-700" },
  { days: 5, emoji: "⭐", label: "Star Streak", xp: 40, color: "bg-yellow-100 border-yellow-300 text-yellow-700" },
  { days: 7, emoji: "💎", label: "Diamond Week", xp: 75, color: "bg-blue-100 border-blue-300 text-blue-700" },
  { days: 14, emoji: "🚀", label: "Rocket Learner", xp: 150, color: "bg-purple-100 border-purple-300 text-purple-700" },
  { days: 21, emoji: "👑", label: "Crown Achiever", xp: 250, color: "bg-amber-100 border-amber-300 text-amber-700" },
  { days: 30, emoji: "🏆", label: "Monthly Legend", xp: 500, color: "bg-emerald-100 border-emerald-300 text-emerald-700" },
];

const DAILY_REWARDS = [
  { day: 1, emoji: "🎁", xp: 5, label: "Mon" },
  { day: 2, emoji: "🎁", xp: 5, label: "Tue" },
  { day: 3, emoji: "🎁", xp: 10, label: "Wed" },
  { day: 4, emoji: "🎁", xp: 5, label: "Thu" },
  { day: 5, emoji: "🎁", xp: 10, label: "Fri" },
  { day: 6, emoji: "🎁", xp: 15, label: "Sat" },
  { day: 7, emoji: "🎉", xp: 30, label: "Sun" },
];

interface StreakRewardsProps {
  streakDays: number;
  onXPGain: (xp: number) => void;
}

export default function StreakRewards({ streakDays, onXPGain }: StreakRewardsProps) {
  const [checkedIn, setCheckedIn] = useState(() => {
    if (typeof window === "undefined") return false;
    const key = `kk_checkin_${new Date().toDateString()}`;
    return !!sessionStorage.getItem(key);
  });
  const [showCelebration, setShowCelebration] = useState(false);
  const [claimedXP, setClaimedXP] = useState(0);

  const today = new Date().getDay(); // 0 = Sun... map to 1-indexed Mon-Sun
  const todayIdx = today === 0 ? 6 : today - 1;

  function handleCheckIn() {
    if (checkedIn) return;
    const key = `kk_checkin_${new Date().toDateString()}`;
    sessionStorage.setItem(key, "1");
    setCheckedIn(true);

    const reward = DAILY_REWARDS[todayIdx];
    const xp = reward.xp;
    setClaimedXP(xp);
    onXPGain(xp);
    setShowCelebration(true);
    setTimeout(() => setShowCelebration(false), 3000);
  }

  const nextMilestone = STREAK_MILESTONES.find((m) => m.days > streakDays);
  const reachedMilestones = STREAK_MILESTONES.filter((m) => m.days <= streakDays);

  return (
    <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 rounded-2xl border border-orange-200 p-4 lg:p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-2xl"
          >
            🔥
          </motion.span>
          <div>
            <h3 className="text-base font-black text-kk-text-primary">Daily Check-in</h3>
            <p className="text-[10px] text-kk-text-muted">
              {streakDays} day streak{nextMilestone ? ` • ${nextMilestone.days - streakDays} days to ${nextMilestone.emoji} ${nextMilestone.label}` : " • Max streak!"}
            </p>
          </div>
        </div>
        {!checkedIn ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCheckIn}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs shadow-md"
          >
            ✨ Check In!
          </motion.button>
        ) : (
          <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
            ✓ Checked in!
          </span>
        )}
      </div>

      {/* Weekly calendar */}
      <div className="grid grid-cols-7 gap-1.5">
        {DAILY_REWARDS.map((dr, i) => {
          const isPast = i < todayIdx;
          const isToday = i === todayIdx;
          const isFuture = i > todayIdx;
          return (
            <div
              key={dr.day}
              className={`text-center p-2 rounded-xl border transition-all ${
                isToday && checkedIn
                  ? "bg-emerald-100 border-emerald-300"
                  : isToday
                  ? "bg-white border-orange-400 shadow-sm ring-2 ring-orange-200"
                  : isPast
                  ? "bg-white/60 border-gray-200"
                  : isFuture
                  ? "bg-white/30 border-gray-100 opacity-50"
                  : ""
              }`}
            >
              <span className="text-lg block">{isToday && checkedIn ? "✅" : isPast ? "✓" : dr.emoji}</span>
              <p className="text-[9px] font-bold text-kk-text-muted">{dr.label}</p>
              <p className="text-[9px] text-kk-text-muted">+{dr.xp}</p>
            </div>
          );
        })}
      </div>

      {/* Streak milestones */}
      <div>
        <p className="text-[10px] font-bold text-kk-text-muted uppercase tracking-wider mb-2">Streak Milestones</p>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {STREAK_MILESTONES.map((m) => {
            const reached = streakDays >= m.days;
            return (
              <div
                key={m.days}
                className={`flex-shrink-0 text-center p-2.5 rounded-xl border-2 min-w-[70px] transition-all ${
                  reached ? m.color : "bg-gray-50 border-gray-200 opacity-50"
                }`}
              >
                <span className={`text-xl block ${reached ? "" : "grayscale"}`}>{m.emoji}</span>
                <p className="text-[9px] font-bold mt-0.5">{m.days}d</p>
                <p className="text-[8px]">+{m.xp} XP</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Celebration popup */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="fixed inset-0 flex items-center justify-center z-50 bg-black/20 backdrop-blur-sm"
            onClick={() => setShowCelebration(false)}
          >
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="bg-white rounded-2xl p-8 shadow-2xl text-center max-w-xs"
            >
              <motion.span
                animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.3, 1] }}
                transition={{ duration: 0.6 }}
                className="text-5xl block mb-3"
              >
                🎉
              </motion.span>
              <h3 className="text-xl font-black text-kk-text-primary">Checked In!</h3>
              <p className="text-sm text-kk-text-muted mt-1">You earned today&apos;s reward</p>
              <div className="mt-3 inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white px-4 py-2 rounded-full font-bold">
                ⭐ +{claimedXP} XP
              </div>
              {reachedMilestones.length > 0 && (
                <p className="text-[10px] text-kk-text-muted mt-3">
                  🏅 {reachedMilestones[reachedMilestones.length - 1].label} milestone reached!
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
