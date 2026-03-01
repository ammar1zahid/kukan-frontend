"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface XPAnimatorProps {
  xp: number;
  level: number;
  xpForNextLevel?: number;
}

// Simple level thresholds
function getXPForLevel(level: number): number {
  return level * 300;
}

export default function XPAnimator({
  xp,
  level,
  xpForNextLevel,
}: XPAnimatorProps) {
  const [showLevelUp, setShowLevelUp] = useState(false);
  const nextLevelXP = xpForNextLevel || getXPForLevel(level + 1);
  const currentLevelXP = getXPForLevel(level);
  const progress = Math.max(
    0,
    Math.min(
      ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100,
      100
    )
  );

  return (
    <div className="relative">
      {/* XP Bar */}
      <div className="flex items-center gap-3 lg:gap-4">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1.5 lg:mb-2">
            <span className="text-sm lg:text-base font-semibold text-kk-text-primary">
              Level {level}
            </span>
            <span className="text-xs lg:text-sm text-kk-text-muted">
              {xp} / {nextLevelXP} XP
            </span>
          </div>
          <div className="w-full h-3 lg:h-4 bg-kk-surface-alt rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-kk-primary to-kk-secondary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <p className="hidden lg:block text-xs text-kk-text-muted mt-1.5">
            {Math.round(progress)}% to Level {level + 1}
          </p>
        </div>
        <motion.div
          whileTap={{ scale: 1.3 }}
          whileHover={{ scale: 1.1 }}
          className="w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-gradient-to-br from-kk-primary-light to-kk-primary/20 flex items-center justify-center text-xl lg:text-2xl font-bold text-kk-primary cursor-pointer shadow-sm"
          onClick={() => setShowLevelUp(true)}
        >
          ⭐
        </motion.div>
      </div>

      {/* Level-up celebration overlay */}
      <AnimatePresence>
        {showLevelUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40"
            onClick={() => setShowLevelUp(false)}
          >
            <motion.div
              initial={{ scale: 0.5, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.5, y: 50 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="bg-white rounded-3xl p-8 text-center shadow-2xl mx-4 max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                animate={{ rotate: [0, -10, 10, -10, 0] }}
                transition={{ duration: 0.6 }}
                className="text-7xl mb-4"
              >
                🏆
              </motion.div>
              <h2 className="text-2xl font-bold text-kk-text-primary">
                Level {level}!
              </h2>
              <p className="text-kk-text-secondary mt-2">
                You have {xp} XP — keep going!
              </p>
              <div className="mt-2 text-4xl">🎉✨🌟</div>
              <button
                onClick={() => setShowLevelUp(false)}
                className="mt-6 px-8 py-3 rounded-xl bg-kk-primary text-white font-semibold min-h-[48px]"
              >
                Awesome!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
