"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { User } from "@/types";

interface DailyGreetingProps {
  child: User;
  onDismiss: () => void;
}

const greetings = [
  "Ready for an awesome day of learning?",
  "Your brain is supercharged today! Let's go!",
  "New adventures await you! 🚀",
  "Time to get smarter and earn some XP!",
  "Your skills are growing every day!",
  "Let's make today amazing together!",
];

const tips = [
  "Try to complete all your tasks today for bonus XP!",
  "Don't rush — think carefully for better scores!",
  "You're building your skills one task at a time!",
  "Every challenge makes your brain stronger 💪",
  "You're on a roll — keep that streak going!",
  "Check your Reward Vault for something awesome!",
];

function getTimeGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const avatarEmojis: Record<string, string> = {
  fox: "🦊",
  bunny: "🐰",
  bear: "🐻",
  panda: "🐼",
  cat: "🐱",
  owl: "🦉",
};

export default function DailyGreeting({ child, onDismiss }: DailyGreetingProps) {
  const [visible, setVisible] = useState(true);
  const [greeting] = useState(
    () => greetings[Math.floor(Math.random() * greetings.length)]
  );
  const [tip] = useState(
    () => tips[Math.floor(Math.random() * tips.length)]
  );

  // Auto-dismiss after 6 seconds
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 6000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!visible) {
      const timer = setTimeout(onDismiss, 400);
      return () => clearTimeout(timer);
    }
  }, [visible, onDismiss]);

  const avatar = avatarEmojis[child.avatar || "fox"] || "🧒";
  const firstName = child.name.split(" ")[0];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-kk-primary/80 to-kk-secondary/80 backdrop-blur-sm p-6"
        >
          <motion.div
            initial={{ y: 30 }}
            animate={{ y: 0 }}
            className="bg-white rounded-3xl p-8 lg:p-12 max-w-sm lg:max-w-lg w-full text-center shadow-2xl"
          >
            {/* Avatar */}
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="text-7xl mb-4"
            >
              {avatar}
            </motion.div>

            {/* Greeting */}
            <h2 className="text-xl font-bold text-kk-text-primary mb-1">
              {getTimeGreeting()}, {firstName}!
            </h2>
            <p className="text-sm text-kk-text-secondary mb-4">{greeting}</p>

            {/* Stats */}
            <div className="flex justify-center gap-4 mb-4">
              <div className="px-3 py-2 rounded-xl bg-kk-primary/10 text-center">
                <p className="text-lg font-bold text-kk-primary">
                  {child.xp || 0}
                </p>
                <p className="text-[10px] text-kk-text-muted">Total XP</p>
              </div>
              <div className="px-3 py-2 rounded-xl bg-kk-secondary/10 text-center">
                <p className="text-lg font-bold text-kk-secondary">
                  Lv {child.level || 1}
                </p>
                <p className="text-[10px] text-kk-text-muted">Level</p>
              </div>
              <div className="px-3 py-2 rounded-xl bg-kk-success/10 text-center">
                <p className="text-lg font-bold text-kk-success">
                  {child.streak_days || 0}
                </p>
                <p className="text-[10px] text-kk-text-muted">Day Streak</p>
              </div>
            </div>

            {/* Tip */}
            <div className="px-4 py-2 rounded-xl bg-kk-surface-alt mb-5">
              <p className="text-xs text-kk-text-secondary">
                💡 <strong>Tip:</strong> {tip}
              </p>
            </div>

            {/* Start button */}
            <button
              onClick={() => setVisible(false)}
              className="w-full py-3 rounded-2xl bg-kk-primary text-white font-semibold text-sm hover:bg-kk-primary/90 active:scale-[0.97] transition-all shadow-lg shadow-kk-primary/25"
            >
              Let&apos;s Go! 🚀
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
