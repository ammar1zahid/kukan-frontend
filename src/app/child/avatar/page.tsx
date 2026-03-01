"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import { getChildRewards, getRewards } from "@/services/api";
import type { Reward, ChildReward } from "@/types";

const avatarOptions = [
  { key: "fox", emoji: "🦊", name: "Fox" },
  { key: "bunny", emoji: "🐰", name: "Bunny" },
  { key: "bear", emoji: "🐻", name: "Bear" },
  { key: "panda", emoji: "🐼", name: "Panda" },
  { key: "cat", emoji: "🐱", name: "Cat" },
  { key: "owl", emoji: "🦉", name: "Owl" },
];

function getLevelTitle(level: number): string {
  if (level >= 10) return "Master Explorer";
  if (level >= 7) return "Star Learner";
  if (level >= 5) return "Brave Thinker";
  if (level >= 3) return "Curious Mind";
  return "Little Beginner";
}

// Level map milestones
const levelMap = [
  { level: 1, name: "Start Island", emoji: "🏝️" },
  { level: 2, name: "Forest Trail", emoji: "🌲" },
  { level: 3, name: "River Crossing", emoji: "🌊" },
  { level: 4, name: "Mountain Path", emoji: "⛰️" },
  { level: 5, name: "Star Valley", emoji: "🌟" },
  { level: 6, name: "Crystal Cave", emoji: "💎" },
  { level: 7, name: "Cloud City", emoji: "☁️" },
  { level: 8, name: "Rainbow Bridge", emoji: "🌈" },
  { level: 9, name: "Dragon Peak", emoji: "🐉" },
  { level: 10, name: "Champion Castle", emoji: "🏰" },
];

export default function ChildAvatarPage() {
  const { user, setUser } = useAuth();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [childRewards, setChildRewards] = useState<ChildReward[]>([]);

  useEffect(() => {
    if (!user) return;
    Promise.all([getRewards(), getChildRewards(user.id)]).then(([r, cr]) => {
      setRewards(r);
      setChildRewards(cr);
    });
  }, [user]);

  if (!user) return null;

  const currentAvatar =
    avatarOptions.find((a) => a.key === user.avatar) || avatarOptions[0];
  const streak = user.streak_days || 0;
  const currentLevel = user.level || 1;

  const earnedBadges = rewards.filter((r) =>
    childRewards.some(
      (cr) =>
        cr.reward_id === r.id &&
        (cr.status === "unlocked" || cr.status === "approved")
    )
  );

  return (
    <div className="space-y-8">
      {/* ── Desktop: Two-column layout ── */}
      <div className="lg:flex lg:gap-8">
        {/* Left column: Profile + Stats */}
        <div className="lg:w-96 xl:w-[420px] lg:flex-shrink-0 space-y-6">
          {/* Profile card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl lg:rounded-3xl p-6 lg:p-8 shadow-sm border border-kk-border text-center"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="text-7xl lg:text-8xl mb-3"
            >
              {currentAvatar.emoji}
            </motion.div>
            <h2 className="text-2xl lg:text-3xl font-bold text-kk-text-primary">
              {user.name}
            </h2>
            <p className="text-kk-text-secondary mt-1 text-sm lg:text-base">
              {getLevelTitle(currentLevel)}
            </p>

            <div className="flex items-center justify-center gap-4 lg:gap-6 mt-5 lg:mt-6">
              <div className="text-center">
                <p className="text-2xl lg:text-3xl font-bold text-kk-primary">
                  {currentLevel}
                </p>
                <p className="text-xs lg:text-sm text-kk-text-muted">Level</p>
              </div>
              <div className="w-px h-8 lg:h-10 bg-kk-border" />
              <div className="text-center">
                <p className="text-2xl lg:text-3xl font-bold text-kk-secondary">
                  {user.xp || 0}
                </p>
                <p className="text-xs lg:text-sm text-kk-text-muted">Total XP</p>
              </div>
              <div className="w-px h-8 lg:h-10 bg-kk-border" />
              <div className="text-center">
                <p className="text-2xl lg:text-3xl font-bold text-orange-500">
                  🔥 {streak}
                </p>
                <p className="text-xs lg:text-sm text-kk-text-muted">Streak</p>
              </div>
              <div className="w-px h-8 lg:h-10 bg-kk-border" />
              <div className="text-center">
                <p className="text-2xl lg:text-3xl font-bold text-kk-success">
                  {user.age || "?"}
                </p>
                <p className="text-xs lg:text-sm text-kk-text-muted">Age</p>
              </div>
            </div>
          </motion.div>

          {/* Avatar picker */}
          <div>
            <h3 className="text-lg font-semibold text-kk-text-primary mb-3">
              Choose Your Avatar
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {avatarOptions.map((avatar) => {
                const selected = avatar.key === user.avatar;
                return (
                  <motion.button
                    key={avatar.key}
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.03 }}
                    onClick={() => setUser({ ...user, avatar: avatar.key })}
                    className={`p-4 lg:p-5 rounded-2xl text-center transition-all min-h-[80px] ${
                      selected
                        ? "bg-kk-primary-light border-2 border-kk-primary shadow-md"
                        : "bg-white border-2 border-kk-border hover:border-kk-primary-light hover:shadow-sm"
                    }`}
                  >
                    <span className="text-4xl lg:text-5xl block">{avatar.emoji}</span>
                    <span className="text-xs lg:text-sm font-medium text-kk-text-secondary mt-1 block">
                      {avatar.name}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: Level Map + Badges */}
        <div className="flex-1 min-w-0 space-y-6 mt-8 lg:mt-0">
          {/* Level Progress Map */}
          <div>
            <h3 className="text-lg font-semibold text-kk-text-primary mb-3">
              🗺️ Level Map
            </h3>
            <div className="bg-white rounded-2xl lg:rounded-3xl p-4 lg:p-6 shadow-sm border border-kk-border">
              {/* Desktop: grid layout, Mobile: horizontal scroll */}
              <div className="hidden lg:grid lg:grid-cols-5 gap-4">
                {levelMap.map((lm) => {
                  const reached = currentLevel >= lm.level;
                  const isCurrent = currentLevel === lm.level;
                  return (
                    <motion.div
                      key={lm.level}
                      initial={{ scale: 0.8 }}
                      animate={{ scale: isCurrent ? 1.05 : 1 }}
                      className={`text-center p-3 rounded-2xl transition-all ${
                        isCurrent
                          ? "bg-kk-primary/10 border-2 border-kk-primary shadow-sm"
                          : reached
                          ? "bg-kk-surface-alt border border-kk-border"
                          : "opacity-40 grayscale"
                      }`}
                    >
                      <div className={`text-3xl mb-1 ${isCurrent ? "animate-float" : ""}`}>
                        {lm.emoji}
                      </div>
                      <p className="text-xs font-semibold text-kk-text-primary leading-tight">
                        {lm.name}
                      </p>
                      <p className="text-[10px] text-kk-text-muted mt-0.5">
                        Level {lm.level}
                      </p>
                      {isCurrent && (
                        <span className="inline-block mt-1 text-[10px] font-bold text-kk-primary bg-kk-primary/10 px-2 py-0.5 rounded-full">
                          YOU
                        </span>
                      )}
                    </motion.div>
                  );
                })}
              </div>
              {/* Mobile: horizontal scroll */}
              <div className="lg:hidden flex items-center gap-1 overflow-x-auto pb-2">
                {levelMap.map((lm, i) => {
                  const reached = currentLevel >= lm.level;
                  const isCurrent = currentLevel === lm.level;
                  return (
                    <React.Fragment key={lm.level}>
                      <motion.div
                        initial={{ scale: 0.8 }}
                        animate={{ scale: isCurrent ? 1.15 : 1 }}
                        className={`flex-shrink-0 w-14 text-center ${
                          reached ? "" : "opacity-40 grayscale"
                        }`}
                      >
                        <div
                          className={`text-2xl mb-0.5 ${
                            isCurrent ? "animate-float" : ""
                          }`}
                        >
                          {lm.emoji}
                        </div>
                        <p className="text-[9px] font-medium text-kk-text-muted leading-tight">
                          {lm.name}
                        </p>
                        {isCurrent && (
                          <span className="inline-block mt-0.5 text-[8px] font-bold text-kk-primary">
                            YOU
                          </span>
                        )}
                      </motion.div>
                      {i < levelMap.length - 1 && (
                        <div
                          className={`flex-shrink-0 w-4 h-0.5 ${
                            currentLevel > lm.level
                              ? "bg-kk-primary"
                              : "bg-kk-border"
                          }`}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Earned badges */}
          <div>
            <h3 className="text-lg font-semibold text-kk-text-primary mb-3">
              🏅 My Badges
            </h3>
            {earnedBadges.length === 0 ? (
              <div className="bg-kk-surface-alt rounded-2xl lg:rounded-3xl p-6 lg:p-8 text-center border border-kk-border">
                <span className="text-5xl block mb-3">🔒</span>
                <p className="text-sm lg:text-base text-kk-text-muted">
                  Complete tasks and unlock rewards to earn badges!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 lg:gap-4">
                {earnedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="px-4 py-3 lg:p-4 bg-kk-success-light rounded-xl lg:rounded-2xl text-sm lg:text-base font-medium text-green-700 text-center border border-green-200"
                  >
                    <span className="text-2xl lg:text-3xl block mb-1">{badge.icon}</span>
                    {badge.name}
                  </div>
                ))}
                <div className="px-4 py-3 lg:p-4 bg-kk-surface-alt rounded-xl lg:rounded-2xl text-sm text-kk-text-muted text-center border border-kk-border">
                  <span className="text-2xl lg:text-3xl block mb-1">🔒</span>
                  More to unlock...
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
