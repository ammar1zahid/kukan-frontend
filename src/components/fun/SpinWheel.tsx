"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface SpinWheelProps {
  onReward: (xp: number, label: string) => void;
}

const SEGMENTS = [
  { label: "+10 XP", xp: 10, color: "from-pink-400 to-pink-500", emoji: "⭐" },
  { label: "+25 XP", xp: 25, color: "from-blue-400 to-blue-500", emoji: "🌟" },
  { label: "+5 XP", xp: 5, color: "from-green-400 to-green-500", emoji: "✨" },
  { label: "+50 XP", xp: 50, color: "from-purple-400 to-purple-500", emoji: "💎" },
  { label: "+15 XP", xp: 15, color: "from-yellow-400 to-yellow-500", emoji: "🔥" },
  { label: "+30 XP", xp: 30, color: "from-cyan-400 to-cyan-500", emoji: "🚀" },
  { label: "2× Next", xp: 0, color: "from-orange-400 to-orange-500", emoji: "⚡" },
  { label: "+100 XP", xp: 100, color: "from-rose-400 to-red-500", emoji: "👑" },
];

export default function SpinWheel({ onReward }: SpinWheelProps) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<(typeof SEGMENTS)[0] | null>(null);
  const [hasSpun, setHasSpun] = useState(() => {
    if (typeof window === "undefined") return false;
    const key = `kk_spin_${new Date().toDateString()}`;
    return !!sessionStorage.getItem(key);
  });

  const spin = useCallback(() => {
    if (spinning || hasSpun) return;
    setSpinning(true);
    setResult(null);

    // Weighted random — rarer = less chance
    const weights = [20, 15, 25, 5, 18, 10, 5, 2]; // matches SEGMENTS order
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;
    let winnerIdx = 0;
    for (let i = 0; i < weights.length; i++) {
      random -= weights[i];
      if (random <= 0) { winnerIdx = i; break; }
    }

    const segmentAngle = 360 / SEGMENTS.length;
    // Calculate target rotation: multiple full rotations + land on winner
    const targetAngle = 360 * 5 + (360 - winnerIdx * segmentAngle - segmentAngle / 2);
    setRotation((prev) => prev + targetAngle);

    setTimeout(() => {
      setSpinning(false);
      setResult(SEGMENTS[winnerIdx]);
      setHasSpun(true);
      const key = `kk_spin_${new Date().toDateString()}`;
      sessionStorage.setItem(key, "1");
      if (SEGMENTS[winnerIdx].xp > 0) {
        onReward(SEGMENTS[winnerIdx].xp, SEGMENTS[winnerIdx].label);
      }
    }, 4000);
  }, [spinning, hasSpun, onReward]);

  const segAngle = 360 / SEGMENTS.length;

  return (
    <div className="flex flex-col items-center">
      {/* Wheel container */}
      <div className="relative w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80">
        {/* Pointer */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
          <div className="w-0 h-0 border-l-[14px] border-r-[14px] border-t-[24px] border-l-transparent border-r-transparent border-t-kk-danger drop-shadow-lg" />
        </div>

        {/* Spinning disc */}
        <motion.div
          animate={{ rotate: rotation }}
          transition={{ duration: 4, ease: [0.2, 0.8, 0.3, 1] }}
          className="w-full h-full rounded-full border-4 border-white shadow-2xl overflow-hidden relative"
          style={{ transformOrigin: "center center" }}
        >
          {SEGMENTS.map((seg, i) => {
            const startAngle = i * segAngle;
            return (
              <div
                key={i}
                className="absolute inset-0"
                style={{
                  transform: `rotate(${startAngle}deg)`,
                  clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.tan((segAngle * Math.PI) / 360)}% 0%)`,
                }}
              >
                <div className={`w-full h-full bg-gradient-to-br ${seg.color}`} />
              </div>
            );
          })}
          {/* Segment labels */}
          {SEGMENTS.map((seg, i) => {
            const angle = i * segAngle + segAngle / 2;
            return (
              <div
                key={`label-${i}`}
                className="absolute"
                style={{
                  top: "50%",
                  left: "50%",
                  transform: `rotate(${angle}deg) translateY(-35%) translate(-50%, -50%)`,
                  transformOrigin: "0 0",
                }}
              >
                <span className="text-lg lg:text-xl">{seg.emoji}</span>
              </div>
            );
          })}
          {/* Center circle */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-full bg-white shadow-lg flex items-center justify-center border-4 border-kk-primary">
              <span className="text-2xl lg:text-3xl">🎰</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Spin button */}
      <motion.button
        whileHover={!hasSpun && !spinning ? { scale: 1.05 } : {}}
        whileTap={!hasSpun && !spinning ? { scale: 0.95 } : {}}
        onClick={spin}
        disabled={spinning || hasSpun}
        className={`mt-6 px-8 py-3.5 rounded-2xl font-bold text-base lg:text-lg shadow-lg transition-all min-h-[52px] ${
          hasSpun
            ? "bg-kk-surface-alt text-kk-text-muted cursor-not-allowed"
            : spinning
            ? "bg-kk-warning text-white animate-pulse"
            : "bg-gradient-to-r from-kk-primary to-kk-secondary text-white hover:shadow-xl"
        }`}
      >
        {hasSpun ? "🎉 Come back tomorrow!" : spinning ? "🎰 Spinning..." : "🎡 Spin the Wheel!"}
      </motion.button>

      {/* Result popup */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="mt-4 px-6 py-4 bg-white rounded-2xl shadow-xl border-2 border-kk-success text-center"
          >
            <p className="text-3xl mb-1">{result.emoji}</p>
            <p className="text-lg font-bold text-kk-text-primary">You won {result.label}!</p>
            {result.xp > 0 && (
              <p className="text-sm text-kk-success font-medium">Added to your XP total ✨</p>
            )}
            {result.xp === 0 && (
              <p className="text-sm text-orange-500 font-medium">Your next task gives double XP! ⚡</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
