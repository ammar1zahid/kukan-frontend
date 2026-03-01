"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface TreasureHuntProps {
  completedTasks: number;
  onChestOpen: (xp: number) => void;
}

/* ── Map pieces are earned by completing tasks ── */
const MAP_PIECES = 12;
const CHEST_EVERY = 3; // A chest unlocks every 3 pieces

const ISLAND_NAMES = [
  "Starter Shore",
  "Puzzle Cove",
  "Riddle Reef",
  "Wisdom Peak",
];

const TREASURE_CHESTS: { name: string; emoji: string; xp: number; rarity: string; color: string }[] = [
  { name: "Bronze Chest", emoji: "🪙", xp: 20, rarity: "Common", color: "from-amber-100 to-orange-200" },
  { name: "Silver Chest", emoji: "💰", xp: 40, rarity: "Rare", color: "from-gray-100 to-slate-200" },
  { name: "Gold Chest", emoji: "👑", xp: 75, rarity: "Epic", color: "from-yellow-100 to-amber-200" },
  { name: "Diamond Chest", emoji: "💎", xp: 150, rarity: "Legendary", color: "from-cyan-100 to-blue-200" },
];

const MAP_ICONS = ["🏝️", "🗿", "🌴", "🌋", "⛵", "🏴‍☠️", "🧭", "🗺️", "🦜", "⚓", "🔱", "🏰"];

export default function TreasureHunt({ completedTasks, onChestOpen }: TreasureHuntProps) {
  const [pieces, setPieces] = useState(Math.min(completedTasks, MAP_PIECES));
  const [openingChest, setOpeningChest] = useState<number | null>(null);
  const [openedChests, setOpenedChests] = useState<number[]>(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("kk-opened-chests");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [reward, setReward] = useState<typeof TREASURE_CHESTS[number] | null>(null);

  useEffect(() => {
    setPieces(Math.min(completedTasks, MAP_PIECES));
  }, [completedTasks]);

  useEffect(() => {
    sessionStorage.setItem("kk-opened-chests", JSON.stringify(openedChests));
  }, [openedChests]);

  const chestsAvailable = Math.floor(pieces / CHEST_EVERY);
  
  const openChest = (chestIdx: number) => {
    if (openedChests.includes(chestIdx)) return;
    setOpeningChest(chestIdx);
    
    // Determine reward based on chest index (later chests = better)
    const chestType = TREASURE_CHESTS[Math.min(chestIdx, TREASURE_CHESTS.length - 1)];
    
    setTimeout(() => {
      setReward(chestType);
      setOpenedChests((prev) => [...prev, chestIdx]);
      onChestOpen(chestType.xp);
    }, 1500);
  };

  const closeReward = () => {
    setReward(null);
    setOpeningChest(null);
  };

  const currentIsland = Math.floor(pieces / CHEST_EVERY);

  return (
    <div className="space-y-6">
      {/* Map Progress Header */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-100 rounded-3xl p-5 lg:p-8">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-lg lg:text-xl font-bold text-emerald-800">🗺️ Treasure Map</h3>
            <p className="text-sm text-emerald-600">Complete tasks to find map pieces!</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-emerald-700">{pieces}/{MAP_PIECES}</p>
            <p className="text-xs text-emerald-600">pieces found</p>
          </div>
        </div>
        
        {/* Map Progress Bar */}
        <div className="h-4 bg-white/60 rounded-full overflow-hidden shadow-inner">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(pieces / MAP_PIECES) * 100}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 rounded-full relative"
          >
            <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[10px]">⛵</span>
          </motion.div>
        </div>

        {/* Island markers */}
        <div className="flex justify-between mt-2 px-1">
          {ISLAND_NAMES.map((name, i) => (
            <div key={name} className={`text-center ${currentIsland >= i ? "opacity-100" : "opacity-40"}`}>
              <p className="text-lg">{["🏝️", "🏴‍☠️", "🗿", "🏰"][i]}</p>
              <p className="text-[10px] lg:text-xs font-medium text-emerald-700">{name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Map Grid — visual treasure map */}
      <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-sm border border-kk-border">
        <h4 className="text-base font-bold text-kk-text-primary mb-4">🧩 Map Pieces Collected</h4>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 lg:gap-3">
          {Array.from({ length: MAP_PIECES }).map((_, i) => {
            const collected = i < pieces;
            return (
              <motion.div
                key={i}
                initial={false}
                animate={collected ? { scale: [0.8, 1.1, 1], rotateY: [180, 0] } : {}}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className={`aspect-square rounded-xl lg:rounded-2xl flex items-center justify-center text-2xl lg:text-3xl border-2 transition-all ${
                  collected
                    ? "bg-gradient-to-br from-amber-50 to-yellow-100 border-amber-300 shadow-sm"
                    : "bg-gray-50 border-dashed border-gray-200"
                }`}
              >
                {collected ? MAP_ICONS[i] : <span className="text-gray-300">?</span>}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Treasure Chests */}
      <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-sm border border-kk-border">
        <h4 className="text-base font-bold text-kk-text-primary mb-4">💰 Treasure Chests</h4>
        <p className="text-sm text-kk-text-muted mb-4">Every {CHEST_EVERY} map pieces unlocks a treasure chest!</p>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
          {TREASURE_CHESTS.map((chest, i) => {
            const unlocked = chestsAvailable > i;
            const opened = openedChests.includes(i);
            const isOpening = openingChest === i;
            
            return (
              <motion.button
                key={i}
                whileHover={unlocked && !opened ? { scale: 1.05 } : {}}
                whileTap={unlocked && !opened ? { scale: 0.95 } : {}}
                onClick={() => unlocked && !opened && openChest(i)}
                disabled={!unlocked || opened}
                className={`relative p-4 lg:p-5 rounded-2xl border-2 transition-all text-center ${
                  opened
                    ? "bg-gradient-to-br " + chest.color + " border-transparent opacity-60"
                    : unlocked
                    ? "bg-gradient-to-br " + chest.color + " border-transparent shadow-md hover:shadow-lg cursor-pointer"
                    : "bg-gray-50 border-dashed border-gray-200"
                }`}
              >
                <motion.span
                  animate={isOpening && !reward ? { rotate: [0, -20, 20, -20, 20, 0], scale: [1, 1.2, 1.2, 1.2, 1.2, 1.3] } : {}}
                  transition={{ duration: 1.5 }}
                  className={`text-3xl lg:text-4xl block mb-2 ${!unlocked ? "grayscale opacity-40" : ""}`}
                >
                  {opened ? "✅" : unlocked ? "🎁" : "🔒"}
                </motion.span>
                <p className={`text-xs lg:text-sm font-bold ${unlocked ? "text-kk-text-primary" : "text-kk-text-muted"}`}>
                  {chest.name}
                </p>
                <p className={`text-[10px] lg:text-xs ${unlocked ? "text-kk-text-secondary" : "text-kk-text-muted"}`}>
                  {opened ? `Claimed ${chest.xp} XP` : unlocked ? "Tap to open!" : `Need ${(i + 1) * CHEST_EVERY} pieces`}
                </p>
                <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  chest.rarity === "Common" ? "bg-amber-200 text-amber-800" :
                  chest.rarity === "Rare" ? "bg-slate-200 text-slate-700" :
                  chest.rarity === "Epic" ? "bg-yellow-200 text-yellow-800" :
                  "bg-cyan-200 text-cyan-800"
                }`}>
                  {chest.rarity}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Reward Popup */}
      <AnimatePresence>
        {reward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={closeReward}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ type: "spring", damping: 15 }}
              onClick={(e) => e.stopPropagation()}
              className={`bg-gradient-to-br ${reward.color} rounded-3xl p-8 lg:p-10 text-center max-w-sm w-full shadow-2xl`}
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-7xl lg:text-8xl mb-4"
              >
                {reward.emoji}
              </motion.div>
              <h3 className="text-2xl lg:text-3xl font-bold text-kk-text-primary mb-2">{reward.name}</h3>
              <p className="text-lg font-medium text-kk-text-secondary mb-1">{reward.rarity} Treasure</p>
              <motion.p
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.2, 1] }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold text-kk-primary mt-3"
              >
                +{reward.xp} XP
              </motion.p>
              {/* Sparkle effects */}
              {[...Array(8)].map((_, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0],
                    x: Math.cos((i / 8) * Math.PI * 2) * 80,
                    y: Math.sin((i / 8) * Math.PI * 2) * 80,
                  }}
                  transition={{ duration: 1.5, delay: 0.2 + i * 0.1, repeat: Infinity }}
                  className="absolute text-xl"
                >
                  ✨
                </motion.span>
              ))}
              <button
                onClick={closeReward}
                className="mt-6 px-6 py-3 bg-white rounded-2xl text-kk-primary font-bold shadow-md hover:shadow-lg transition-all"
              >
                Awesome! 🎉
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
