"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

/* ═══════════════════════════════════════════════════════
   COLLECTION BOOK — Collectible card/sticker system
   Kids earn cards by completing tasks, daily challenges,
   and story quests. Complete sets for bonus XP!
   ═══════════════════════════════════════════════════════ */

interface CollectionCard {
  id: string;
  name: string;
  emoji: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  set: string;
  description: string;
}

interface CardSet {
  id: string;
  name: string;
  emoji: string;
  gradient: string;
  bonusXP: number;
  cards: CollectionCard[];
}

const CARD_SETS: CardSet[] = [
  {
    id: "animals",
    name: "Amazing Animals",
    emoji: "🦁",
    gradient: "from-amber-400 to-orange-500",
    bonusXP: 200,
    cards: [
      { id: "a1", name: "Lion King", emoji: "🦁", rarity: "rare", set: "animals", description: "The king of the savanna" },
      { id: "a2", name: "Happy Dolphin", emoji: "🐬", rarity: "common", set: "animals", description: "Smartest swimmer" },
      { id: "a3", name: "Wise Owl", emoji: "🦉", rarity: "rare", set: "animals", description: "Night watchman" },
      { id: "a4", name: "Swift Eagle", emoji: "🦅", rarity: "epic", set: "animals", description: "The sky ruler" },
      { id: "a5", name: "Arctic Fox", emoji: "🦊", rarity: "common", set: "animals", description: "Snow camouflage master" },
      { id: "a6", name: "Giant Whale", emoji: "🐋", rarity: "legendary", set: "animals", description: "Ocean's gentle giant" },
    ],
  },
  {
    id: "space",
    name: "Cosmic Explorer",
    emoji: "🚀",
    gradient: "from-indigo-500 to-purple-600",
    bonusXP: 250,
    cards: [
      { id: "s1", name: "Red Planet", emoji: "🔴", rarity: "common", set: "space", description: "Fourth from the Sun" },
      { id: "s2", name: "Saturn Rings", emoji: "🪐", rarity: "rare", set: "space", description: "The ringed beauty" },
      { id: "s3", name: "Shooting Star", emoji: "🌠", rarity: "common", set: "space", description: "Make a wish!" },
      { id: "s4", name: "Astronaut", emoji: "👨‍🚀", rarity: "epic", set: "space", description: "Space explorer" },
      { id: "s5", name: "Black Hole", emoji: "🕳️", rarity: "legendary", set: "space", description: "The ultimate mystery" },
      { id: "s6", name: "Alien Friend", emoji: "👽", rarity: "epic", set: "space", description: "Greetings, Earthling!" },
    ],
  },
  {
    id: "nature",
    name: "Nature's Wonders",
    emoji: "🌿",
    gradient: "from-emerald-500 to-teal-600",
    bonusXP: 200,
    cards: [
      { id: "n1", name: "Rainbow", emoji: "🌈", rarity: "rare", set: "nature", description: "After the rain" },
      { id: "n2", name: "Volcano", emoji: "🌋", rarity: "epic", set: "nature", description: "Earth's fire mountain" },
      { id: "n3", name: "Butterfly", emoji: "🦋", rarity: "common", set: "nature", description: "Beautiful transformation" },
      { id: "n4", name: "Lightning", emoji: "⚡", rarity: "rare", set: "nature", description: "Electric sky" },
      { id: "n5", name: "Crystal Cave", emoji: "💎", rarity: "legendary", set: "nature", description: "Hidden underground treasure" },
      { id: "n6", name: "Sunflower", emoji: "🌻", rarity: "common", set: "nature", description: "Follows the sun" },
    ],
  },
  {
    id: "heroes",
    name: "Super Heroes",
    emoji: "🦸",
    gradient: "from-rose-500 to-red-600",
    bonusXP: 300,
    cards: [
      { id: "h1", name: "Speed Runner", emoji: "🏃", rarity: "common", set: "heroes", description: "Faster than light!" },
      { id: "h2", name: "Brain Master", emoji: "🧠", rarity: "rare", set: "heroes", description: "Know-it-all hero" },
      { id: "h3", name: "Shield Bearer", emoji: "🛡️", rarity: "rare", set: "heroes", description: "Protects everyone" },
      { id: "h4", name: "Star Power", emoji: "⭐", rarity: "epic", set: "heroes", description: "Shines brightest" },
      { id: "h5", name: "Time Lord", emoji: "⏰", rarity: "legendary", set: "heroes", description: "Controls time itself!" },
      { id: "h6", name: "Heart Healer", emoji: "💖", rarity: "epic", set: "heroes", description: "Heals with kindness" },
    ],
  },
];

const rarityConfig = {
  common: { label: "Common", color: "text-gray-600", bg: "bg-gray-100", border: "border-gray-300", glow: "" },
  rare: { label: "Rare", color: "text-blue-600", bg: "bg-blue-100", border: "border-blue-400", glow: "shadow-blue-200" },
  epic: { label: "Epic", color: "text-purple-600", bg: "bg-purple-100", border: "border-purple-400", glow: "shadow-purple-200" },
  legendary: { label: "Legendary", color: "text-amber-600", bg: "bg-amber-100", border: "border-amber-400", glow: "shadow-amber-200" },
};

export default function CollectionBookPage() {
  const { user } = useAuth();
  const [ownedCards, setOwnedCards] = useState<Set<string>>(new Set());
  const [selectedCard, setSelectedCard] = useState<CollectionCard | null>(null);
  const [showNewCard, setShowNewCard] = useState(false);
  const [newCard, setNewCard] = useState<CollectionCard | null>(null);
  const [activeSet, setActiveSet] = useState<string>("all");

  const safeSetItem = useCallback((key: string, value: string) => {
    if (user?.id) {
      localStorage.setItem(key, value);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const initializeOwnedCards = async () => {
      const saved = localStorage.getItem(`kk_collection_${user.id}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        setOwnedCards(new Set(parsed));
      } else {
        /* Seed some cards based on XP */
        const xp = user.xp || 0;
        const allCards = CARD_SETS.flatMap((s) => s.cards);
        const cardCount = Math.min(Math.floor(xp / 100) + 2, allCards.length);
        const shuffled = [...allCards].sort(() => Math.random() - 0.5);
        const seeded = shuffled.slice(0, cardCount).map((c) => c.id);
        setOwnedCards(new Set(seeded));
        if (user?.id) {
          safeSetItem(`kk_collection_${user.id}`, JSON.stringify(seeded));
        }
      }
    };

    initializeOwnedCards();
  }, [user, safeSetItem]);

  if (!user) return null;

  const allCards = CARD_SETS.flatMap((s) => s.cards);
  const totalOwned = allCards.filter((c) => ownedCards.has(c.id)).length;

  /* Open a random new card pack */
  function openPack() {
    const unownedCards = allCards.filter((c) => !ownedCards.has(c.id));
    if (unownedCards.length === 0) return;

    /* Weighted by rarity */
    const weights = { common: 40, rare: 30, epic: 20, legendary: 10 };
    const weighted = unownedCards.flatMap((c) =>
      Array(weights[c.rarity]).fill(c)
    );
    const picked = weighted[Math.floor(Math.random() * weighted.length)];

    const updated = new Set(ownedCards);
    updated.add(picked.id);
    setOwnedCards(() => updated);
    if (user?.id) {
      safeSetItem(`kk_collection_${user.id}`, JSON.stringify([...updated]));
    }
    setNewCard(picked);
    setShowNewCard(true);
  }

  const displaySets = activeSet === "all" ? CARD_SETS : CARD_SETS.filter((s) => s.id === activeSet);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl lg:text-2xl font-black text-kk-text-primary flex items-center gap-2">
            📚 Collection Book
          </h2>
          <p className="text-sm text-kk-text-muted mt-0.5">
            Collect cards by completing tasks! {totalOwned}/{allCards.length} discovered
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={openPack}
          disabled={totalOwned >= allCards.length}
          className={`px-5 py-2.5 rounded-xl font-bold text-sm shadow-md transition-all ${
            totalOwned >= allCards.length
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-kk-primary to-kk-secondary text-white hover:shadow-lg"
          }`}
        >
          🎁 Open Card Pack
        </motion.button>
      </div>

      {/* Overall progress */}
      <div className="bg-white rounded-2xl p-5 border border-kk-border shadow-sm">
        <div className="flex justify-between text-xs text-kk-text-muted mb-2">
          <span>Collection Progress</span>
          <span className="font-bold text-kk-primary">{Math.round((totalOwned / allCards.length) * 100)}%</span>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(totalOwned / allCards.length) * 100}%` }}
            transition={{ duration: 1 }}
            className="h-full rounded-full bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400"
          />
        </div>
        <div className="flex gap-4 mt-3">
          {(["common", "rare", "epic", "legendary"] as const).map((r) => {
            const count = allCards.filter((c) => c.rarity === r && ownedCards.has(c.id)).length;
            const total = allCards.filter((c) => c.rarity === r).length;
            return (
              <div key={r} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${rarityConfig[r].bg} border ${rarityConfig[r].border}`} />
                <span className={`text-[10px] font-medium ${rarityConfig[r].color}`}>{count}/{total} {rarityConfig[r].label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Set filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        <button
          onClick={() => setActiveSet("all")}
          className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
            activeSet === "all" ? "bg-kk-primary text-white shadow-md" : "bg-white border border-gray-200 text-kk-text-secondary"
          }`}
        >
          🌟 All Sets
        </button>
        {CARD_SETS.map((s) => {
          const owned = s.cards.filter((c) => ownedCards.has(c.id)).length;
          return (
            <button
              key={s.id}
              onClick={() => setActiveSet(s.id)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                activeSet === s.id ? `bg-gradient-to-r ${s.gradient} text-white shadow-md` : "bg-white border border-gray-200 text-kk-text-secondary"
              }`}
            >
              {s.emoji} {s.name} ({owned}/{s.cards.length})
            </button>
          );
        })}
      </div>

      {/* Card sets */}
      {displaySets.map((set) => {
        const owned = set.cards.filter((c) => ownedCards.has(c.id)).length;
        const setComplete = owned === set.cards.length;

        return (
          <div key={set.id} className="bg-white rounded-2xl lg:rounded-3xl border border-kk-border shadow-sm overflow-hidden">
            <div className={`bg-gradient-to-r ${set.gradient} p-4 text-white flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{set.emoji}</span>
                <div>
                  <h3 className="font-bold text-sm">{set.name}</h3>
                  <p className="text-xs text-white/70">{owned}/{set.cards.length} collected</p>
                </div>
              </div>
              {setComplete && (
                <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                  ✨ Complete! +{set.bonusXP} XP
                </span>
              )}
            </div>

            <div className="p-4 grid grid-cols-3 sm:grid-cols-6 gap-3">
              {set.cards.map((card) => {
                const owned = ownedCards.has(card.id);
                const rConf = rarityConfig[card.rarity];

                return (
                  <motion.button
                    key={card.id}
                    whileHover={owned ? { scale: 1.05, y: -4 } : {}}
                    whileTap={owned ? { scale: 0.95 } : {}}
                    onClick={() => owned && setSelectedCard(card)}
                    className={`relative p-3 rounded-xl border-2 text-center transition-all ${
                      owned
                        ? `bg-white ${rConf.border} hover:shadow-lg ${rConf.glow} cursor-pointer`
                        : "bg-gray-100 border-gray-200 border-dashed opacity-50"
                    }`}
                  >
                    <span className={`text-3xl block mb-1 ${owned ? "" : "grayscale blur-[2px]"}`}>{card.emoji}</span>
                    <p className={`text-[10px] font-bold ${owned ? "text-kk-text-primary" : "text-kk-text-muted"}`}>
                      {owned ? card.name : "???"}
                    </p>
                    {owned && (
                      <span className={`text-[8px] font-bold ${rConf.color} mt-0.5 block`}>{rConf.label}</span>
                    )}
                    {!owned && (
                      <span className="text-[10px] text-kk-text-muted">🔒</span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* ── New card reveal ── */}
      <AnimatePresence>
        {showNewCard && newCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowNewCard(false)}
          >
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 10 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="bg-white rounded-3xl p-8 text-center max-w-xs w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                animate={{ y: [0, -10, 0], rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-6xl mb-4"
              >
                {newCard.emoji}
              </motion.div>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${rarityConfig[newCard.rarity].bg} ${rarityConfig[newCard.rarity].color}`}>
                ✨ {rarityConfig[newCard.rarity].label}
              </span>
              <h3 className="text-xl font-black text-kk-text-primary">{newCard.name}</h3>
              <p className="text-sm text-kk-text-secondary mt-1">{newCard.description}</p>
              <button
                onClick={() => setShowNewCard(false)}
                className="mt-5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-kk-primary to-kk-secondary text-white font-bold"
              >
                Awesome! 🎉
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Card detail modal ── */}
      <AnimatePresence>
        {selectedCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedCard(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`bg-white rounded-3xl p-6 text-center max-w-xs w-full shadow-2xl border-2 ${rarityConfig[selectedCard.rarity].border}`}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="text-5xl block mb-3">{selectedCard.emoji}</span>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${rarityConfig[selectedCard.rarity].bg} ${rarityConfig[selectedCard.rarity].color}`}>
                {rarityConfig[selectedCard.rarity].label}
              </span>
              <h3 className="text-lg font-black text-kk-text-primary">{selectedCard.name}</h3>
              <p className="text-sm text-kk-text-secondary mt-1">{selectedCard.description}</p>
              <button onClick={() => setSelectedCard(null)} className="mt-4 text-sm text-kk-text-muted underline">Close</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
