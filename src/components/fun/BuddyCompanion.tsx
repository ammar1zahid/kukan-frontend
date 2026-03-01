"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useBuddy,
  BUDDY_ACCESSORIES,
  BUDDY_HABITATS,
  MOOD_EMOJIS,
  MOOD_MESSAGES,
} from "@/context/BuddyContext";

/**
 * BuddyCompanion — A floating mini-buddy that appears on every child page.
 * It reacts to tasks, shows speech bubbles, and can be interacted with via quick actions.
 */
export default function BuddyCompanion() {
  const {
    buddy, stage,
    feedBuddy, playWithBuddy, petBuddy,
    dismissSpeech, toggleVisibility,
  } = useBuddy();

  const [expanded, setExpanded] = useState(false);
  const [petAnim, setPetAnim] = useState(false);

  const habitat = BUDDY_HABITATS.find((h) => h.id === buddy.currentHabitat) || BUDDY_HABITATS[0];

  if (!buddy.isVisible) {
    // Show a tiny toggle button to bring buddy back
    return (
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        onClick={toggleVisibility}
        className="fixed bottom-24 right-4 lg:bottom-8 lg:right-8 z-40 w-10 h-10 rounded-full bg-kk-surface-alt border border-kk-border shadow-sm flex items-center justify-center text-sm hover:shadow-md transition-all"
        title="Show buddy"
      >
        🐾
      </motion.button>
    );
  }

  const handlePet = () => {
    petBuddy();
    setPetAnim(true);
    setTimeout(() => setPetAnim(false), 1000);
  };

  const quickActions = [
    { emoji: "🍎", label: "Feed", action: feedBuddy },
    { emoji: "🎾", label: "Play", action: playWithBuddy },
    { emoji: "💕", label: "Pet", action: handlePet },
  ];

  return (
    <div className="fixed bottom-24 right-4 lg:bottom-8 lg:right-8 z-40">
      {/* Speech Bubble */}
      <AnimatePresence>
        {buddy.speechBubble && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            className="absolute bottom-full right-0 mb-3 w-52 lg:w-60"
            onClick={dismissSpeech}
          >
            <div className="bg-white rounded-2xl px-4 py-3 shadow-xl border border-kk-border relative">
              <p className="text-sm font-medium text-kk-text-primary leading-snug">{buddy.speechBubble}</p>
              {/* Tail */}
              <div className="absolute -bottom-2 right-6 w-4 h-4 bg-white border-b border-r border-kk-border transform rotate-45" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Quick Actions */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-full right-0 mb-2 flex flex-col gap-2 items-end"
          >
            {/* Mood message */}
            <div className="bg-white rounded-xl px-3 py-2 shadow-md border border-kk-border text-right max-w-[200px]">
              <p className="text-xs text-kk-text-muted mb-0.5">
                {MOOD_EMOJIS[buddy.mood]} {buddy.name || stage.name} is {buddy.mood}
              </p>
              <p className="text-xs text-kk-text-secondary italic">
                &ldquo;{MOOD_MESSAGES[buddy.mood][0]}&rdquo;
              </p>
            </div>

            {/* Stat bars */}
            <div className="bg-white rounded-xl px-3 py-2 shadow-md border border-kk-border w-44">
              <div className="space-y-1.5">
                <MiniBar label="💕" value={buddy.happiness} color="bg-pink-400" />
                <MiniBar label="⚡" value={buddy.energy} color="bg-yellow-400" />
                <MiniBar label="🍎" value={buddy.hunger} color="bg-green-400" />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              {quickActions.map((qa) => (
                <motion.button
                  key={qa.label}
                  whileTap={{ scale: 0.85 }}
                  whileHover={{ scale: 1.1 }}
                  onClick={(e) => { e.stopPropagation(); qa.action(); }}
                  className="w-11 h-11 rounded-full bg-white shadow-md border border-kk-border flex items-center justify-center text-lg hover:shadow-lg transition-all"
                  title={qa.label}
                >
                  {qa.emoji}
                </motion.button>
              ))}
              <motion.button
                whileTap={{ scale: 0.85 }}
                onClick={(e) => { e.stopPropagation(); toggleVisibility(); }}
                className="w-11 h-11 rounded-full bg-gray-100 shadow-md border border-kk-border flex items-center justify-center text-xs hover:shadow-lg transition-all text-kk-text-muted"
                title="Hide buddy"
              >
                ✕
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Buddy Orb */}
      <motion.button
        onClick={() => setExpanded(!expanded)}
        onDoubleClick={handlePet}
        animate={petAnim
          ? { scale: [1, 1.3, 0.95, 1.15, 1], rotate: [0, -10, 10, -5, 0] }
          : { y: [0, -4, 0] }
        }
        transition={petAnim
          ? { duration: 1 }
          : { duration: 3, repeat: Infinity, ease: "easeInOut" }
        }
        className={`relative w-16 h-16 lg:w-18 lg:h-18 rounded-full bg-gradient-to-br ${habitat.bg} shadow-xl border-2 border-white flex items-center justify-center cursor-pointer select-none hover:shadow-2xl transition-shadow group`}
      >
        {/* Equipped accessories mini display */}
        {buddy.equippedAccessories.length > 0 && (
          <span className="absolute -top-1 -left-1 text-xs">
            {BUDDY_ACCESSORIES.find((a) => a.name === buddy.equippedAccessories[0])?.emoji}
          </span>
        )}

        {/* Buddy emoji */}
        <span className="text-3xl lg:text-4xl">{stage.emoji}</span>

        {/* Mood indicator dot */}
        <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-white shadow-sm flex items-center justify-center text-xs border border-kk-border">
          {MOOD_EMOJIS[buddy.mood]}
        </div>

        {/* Notification pulse when speech is active */}
        {buddy.speechBubble && (
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="absolute inset-0 rounded-full border-2 border-kk-primary"
          />
        )}

        {/* Pet hearts */}
        <AnimatePresence>
          {petAnim && (
            <>
              {[...Array(3)].map((_, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0],
                    y: -20 - i * 10,
                    x: (i - 1) * 15,
                  }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  className="absolute text-sm pointer-events-none"
                >
                  💕
                </motion.span>
              ))}
            </>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

function MiniBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs w-4">{label}</span>
      <div className="flex-1 h-1.5 bg-kk-surface-alt rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-[9px] text-kk-text-muted w-6 text-right">{Math.round(value)}%</span>
    </div>
  );
}
