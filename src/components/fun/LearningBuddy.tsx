"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useBuddy,
  BUDDY_STAGES,
  BUDDY_ACCESSORIES,
  BUDDY_HABITATS,
  MOOD_EMOJIS,
  MOOD_MESSAGES,
} from "@/context/BuddyContext";

type Tab = "home" | "closet" | "habitat" | "diary" | "stats";

export default function LearningBuddy() {
  const {
    buddy, stage, nextStage,
    setBuddyName, feedBuddy, playWithBuddy, petBuddy,
    buyAccessory, toggleAccessory, buyHabitat, setHabitat,
  } = useBuddy();

  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(buddy.name);
  const [petAnim, setPetAnim] = useState(false);
  const [feedType, setFeedType] = useState<string | null>(null);

  const habitat = BUDDY_HABITATS.find((h) => h.id === buddy.currentHabitat) || BUDDY_HABITATS[0];
  const progressToNext = nextStage
    ? Math.min(100, ((buddy.totalXP - stage.minXP) / (nextStage.minXP - stage.minXP)) * 100)
    : 100;

  const saveName = () => {
    setBuddyName(nameInput);
    setEditingName(false);
  };

  const handlePet = () => {
    petBuddy();
    setPetAnim(true);
    setTimeout(() => setPetAnim(false), 1200);
  };

  const handleFeed = (food: string) => {
    setFeedType(food);
    feedBuddy();
    setTimeout(() => setFeedType(null), 1500);
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "closet", label: "Closet", icon: "👗" },
    { id: "habitat", label: "Rooms", icon: "🏡" },
    { id: "diary", label: "Diary", icon: "📔" },
    { id: "stats", label: "Stats", icon: "📊" },
  ];

  return (
    <div className="space-y-5">
      {/* ── Tab Navigation ── */}
      <div className="flex gap-1.5 bg-kk-surface-alt rounded-2xl p-1.5 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all flex-1 justify-center ${
              activeTab === tab.id
                ? "bg-white shadow-sm text-kk-primary"
                : "text-kk-text-muted hover:text-kk-text-secondary"
            }`}
          >
            <span>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {/* ════════ HOME TAB ════════ */}
          {activeTab === "home" && (
            <div className="space-y-5">
              {/* Buddy Habitat Scene */}
              <div className={`relative bg-gradient-to-br ${habitat.bg} rounded-3xl p-6 lg:p-8 text-center overflow-hidden min-h-[320px] lg:min-h-[380px]`}>
                {/* Habitat elements */}
                <div className="absolute inset-0 pointer-events-none">
                  {habitat.elements.map((el, i) => (
                    <motion.div
                      key={i}
                      animate={{
                        y: [0, -12 - i * 3, 0],
                        x: [0, i % 2 ? 8 : -8, 0],
                        rotate: [0, i % 2 ? 5 : -5, 0],
                      }}
                      transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute text-2xl lg:text-3xl"
                      style={{
                        top: `${15 + ((i * 23) % 60)}%`,
                        left: `${5 + ((i * 22) % 85)}%`,
                        opacity: 0.5,
                      }}
                    >
                      {el}
                    </motion.div>
                  ))}
                  {/* Extra sparkles */}
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={`s${i}`}
                      animate={{ opacity: [0, 0.6, 0], scale: [0.5, 1, 0.5] }}
                      transition={{ duration: 2 + i * 0.5, repeat: Infinity, delay: i * 0.8 }}
                      className="absolute text-sm"
                      style={{ top: `${10 + i * 18}%`, left: `${15 + i * 16}%` }}
                    >
                      ✨
                    </motion.div>
                  ))}
                </div>

                {/* Mood indicator */}
                <div className="absolute top-4 right-4">
                  <motion.div
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="bg-white/80 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-sm"
                  >
                    <span className="text-lg">{MOOD_EMOJIS[buddy.mood]}</span>
                    <span className="text-xs font-medium text-kk-text-secondary ml-1 capitalize">{buddy.mood}</span>
                  </motion.div>
                </div>

                {/* Equipped accessories (above buddy) */}
                {buddy.equippedAccessories.length > 0 && (
                  <div className="flex justify-center gap-1 mb-1 relative z-10">
                    {buddy.equippedAccessories.map((name) => {
                      const acc = BUDDY_ACCESSORIES.find((a) => a.name === name);
                      return acc ? (
                        <motion.span
                          key={name}
                          animate={{ y: [0, -3, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="text-xl lg:text-2xl"
                        >
                          {acc.emoji}
                        </motion.span>
                      ) : null;
                    })}
                  </div>
                )}

                {/* The Buddy — clickable to pet */}
                <motion.button
                  onClick={handlePet}
                  animate={petAnim
                    ? { scale: [1, 1.2, 0.95, 1.1, 1], rotate: [0, -8, 8, -4, 0] }
                    : { y: [0, -10, 0] }
                  }
                  transition={petAnim ? { duration: 1.2 } : { duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                  className="text-7xl lg:text-[100px] mb-2 relative inline-block cursor-pointer select-none"
                  whileTap={{ scale: 1.2 }}
                >
                  {stage.emoji}
                  {/* Feed animation */}
                  <AnimatePresence>
                    {feedType && (
                      <motion.span
                        initial={{ opacity: 0, y: 20, scale: 0 }}
                        animate={{ opacity: 1, y: -50, scale: 1.5 }}
                        exit={{ opacity: 0, y: -70, scale: 0 }}
                        className="absolute left-1/2 -translate-x-1/2 text-3xl pointer-events-none"
                      >
                        {feedType}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {/* Pet hearts */}
                  <AnimatePresence>
                    {petAnim && (
                      <>
                        {[...Array(4)].map((_, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{
                              opacity: [0, 1, 0],
                              scale: [0, 1.2, 0],
                              x: (i - 1.5) * 25,
                              y: -30 - i * 15,
                            }}
                            transition={{ duration: 1, delay: i * 0.15 }}
                            className="absolute text-xl pointer-events-none"
                          >
                            💕
                          </motion.span>
                        ))}
                      </>
                    )}
                  </AnimatePresence>
                </motion.button>

                {/* Speech bubble */}
                <AnimatePresence>
                  {buddy.speechBubble && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="bg-white rounded-2xl px-4 py-2 shadow-md max-w-[240px] mx-auto mb-2 relative"
                    >
                      <p className="text-sm font-medium text-kk-text-primary">{buddy.speechBubble}</p>
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white transform rotate-45" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Name */}
                {editingName ? (
                  <div className="flex items-center justify-center gap-2 mb-2 relative z-10">
                    <input
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      maxLength={15}
                      className="text-center text-lg font-bold bg-white/80 rounded-xl px-3 py-1.5 border-2 border-kk-primary outline-none"
                      placeholder="Name your buddy..."
                      autoFocus
                      onKeyDown={(e) => e.key === "Enter" && saveName()}
                    />
                    <button onClick={saveName} className="text-sm font-bold text-white bg-kk-primary px-3 py-1.5 rounded-lg">✓</button>
                  </div>
                ) : (
                  <button onClick={() => { setEditingName(true); setNameInput(buddy.name); }} className="group mb-1 relative z-10">
                    <h3 className="text-xl lg:text-2xl font-bold text-kk-text-primary">
                      {buddy.name || stage.name} <span className="text-sm opacity-0 group-hover:opacity-100 transition-opacity">✏️</span>
                    </h3>
                  </button>
                )}
                <p className="text-sm text-kk-text-secondary relative z-10">{stage.desc}</p>
              </div>

              {/* ── Stat Bars ── */}
              <div className="grid grid-cols-3 gap-3">
                <StatBar label="Happiness" value={buddy.happiness} emoji="💕" color="bg-pink-400" />
                <StatBar label="Energy" value={buddy.energy} emoji="⚡" color="bg-yellow-400" />
                <StatBar label="Hunger" value={buddy.hunger} emoji="🍎" color="bg-green-400" />
              </div>

              {/* ── Evolution Progress ── */}
              <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-sm border border-kk-border">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-kk-text-primary">Evolution Progress</h4>
                  <span className="text-xs font-medium text-kk-primary bg-kk-primary/10 px-2.5 py-1 rounded-full">
                    {buddy.totalXP} XP
                  </span>
                </div>
                {nextStage ? (
                  <>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{stage.emoji}</span>
                      <div className="flex-1">
                        <div className="h-3 bg-kk-surface-alt rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressToNext}%` }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            className="h-full bg-gradient-to-r from-kk-primary via-kk-warning to-kk-secondary rounded-full"
                          />
                        </div>
                      </div>
                      <span className="text-2xl">{nextStage.emoji}</span>
                    </div>
                    <p className="text-xs text-kk-text-muted text-center">
                      {nextStage.minXP - buddy.totalXP} XP until <b>{nextStage.name}</b>!
                    </p>
                  </>
                ) : (
                  <div className="text-center py-2">
                    <p className="text-sm font-bold text-kk-primary">🏆 Max Evolution Reached!</p>
                    <p className="text-xs text-kk-text-muted">Your buddy is a legend!</p>
                  </div>
                )}

                {/* Stage roadmap */}
                <div className="flex items-center gap-1.5 mt-4 overflow-x-auto pb-1">
                  {BUDDY_STAGES.map((s, i) => {
                    const unlocked = buddy.totalXP >= s.minXP;
                    const isCurrent = s.name === stage.name;
                    return (
                      <React.Fragment key={s.name}>
                        {i > 0 && (
                          <div className={`w-4 lg:w-6 h-0.5 flex-shrink-0 ${unlocked ? "bg-kk-success" : "bg-kk-border"}`} />
                        )}
                        <div className={`flex-shrink-0 p-1.5 rounded-lg text-center transition-all ${
                          isCurrent ? "bg-kk-primary/10 ring-2 ring-kk-primary" : ""
                        }`}>
                          <span className={`text-lg lg:text-xl ${unlocked ? "" : "opacity-25 grayscale"}`}>{s.emoji}</span>
                          <p className="text-[9px] text-kk-text-muted whitespace-nowrap">{s.minXP}</p>
                        </div>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>

              {/* ── Interaction Hub ── */}
              <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-sm border border-kk-border">
                <h4 className="text-sm font-bold text-kk-text-primary mb-4">🎮 Interact</h4>

                {/* Feed section */}
                <div className="mb-4">
                  <p className="text-xs text-kk-text-muted mb-2">🍽️ Feed your buddy</p>
                  <div className="flex gap-2 flex-wrap">
                    {[
                      { emoji: "🍎", name: "Apple" },
                      { emoji: "🍕", name: "Pizza" },
                      { emoji: "🍪", name: "Cookie" },
                      { emoji: "🧁", name: "Cupcake" },
                      { emoji: "🥤", name: "Juice" },
                      { emoji: "📚", name: "Knowledge" },
                    ].map((food) => (
                      <motion.button
                        key={food.name}
                        whileTap={{ scale: 0.9 }}
                        whileHover={{ scale: 1.08 }}
                        onClick={() => handleFeed(food.emoji)}
                        className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-kk-surface-alt hover:bg-kk-primary/5 hover:shadow-sm transition-all group"
                      >
                        <span className="text-2xl group-hover:scale-110 transition-transform">{food.emoji}</span>
                        <span className="text-[10px] text-kk-text-muted">{food.name}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Play section */}
                <div>
                  <p className="text-xs text-kk-text-muted mb-2">🎾 Play activities</p>
                  <div className="flex gap-2 flex-wrap">
                    {[
                      { emoji: "🎾", name: "Fetch" },
                      { emoji: "🎵", name: "Dance" },
                      { emoji: "🧩", name: "Puzzle" },
                      { emoji: "🎨", name: "Paint" },
                      { emoji: "📖", name: "Story" },
                    ].map((activity) => (
                      <motion.button
                        key={activity.name}
                        whileTap={{ scale: 0.9 }}
                        whileHover={{ scale: 1.08 }}
                        onClick={playWithBuddy}
                        className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-kk-surface-alt hover:bg-kk-secondary/5 hover:shadow-sm transition-all group"
                      >
                        <span className="text-2xl group-hover:scale-110 transition-transform">{activity.emoji}</span>
                        <span className="text-[10px] text-kk-text-muted">{activity.name}</span>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ── Mood Messages ── */}
              <div className="bg-white rounded-2xl lg:rounded-3xl p-5 shadow-sm border border-kk-border">
                <h4 className="text-sm font-bold text-kk-text-primary mb-2">
                  💬 {buddy.name || stage.name} says...
                </h4>
                <motion.p
                  key={buddy.mood}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-sm text-kk-text-secondary italic"
                >
                  &ldquo;{MOOD_MESSAGES[buddy.mood][0]}&rdquo;
                </motion.p>
              </div>
            </div>
          )}

          {/* ════════ CLOSET TAB ════════ */}
          {activeTab === "closet" && (
            <div className="space-y-5">
              {/* Preview */}
              <div className={`bg-gradient-to-br ${habitat.bg} rounded-3xl p-6 text-center`}>
                <div className="flex justify-center gap-1 mb-1">
                  {buddy.equippedAccessories.map((name) => {
                    const acc = BUDDY_ACCESSORIES.find((a) => a.name === name);
                    return acc ? <span key={name} className="text-xl">{acc.emoji}</span> : null;
                  })}
                </div>
                <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-6xl lg:text-7xl mb-2">
                  {stage.emoji}
                </motion.div>
                <p className="text-sm text-kk-text-secondary">
                  {buddy.equippedAccessories.length === 0 ? "No accessories equipped" : `${buddy.equippedAccessories.length} items equipped`}
                </p>
              </div>

              {/* Shop grid */}
              <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-sm border border-kk-border">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-bold text-kk-text-primary">🛍️ Accessory Shop</h4>
                  <span className="text-xs font-medium text-kk-primary">💰 {buddy.totalXP} XP</span>
                </div>

                {(["head", "face", "body", "toy"] as const).map((cat) => {
                  const items = BUDDY_ACCESSORIES.filter((a) => a.category === cat);
                  return (
                    <div key={cat} className="mb-4 last:mb-0">
                      <p className="text-xs text-kk-text-muted uppercase tracking-wide mb-2">
                        {cat === "head" ? "🎩 Head" : cat === "face" ? "👓 Face" : cat === "body" ? "👕 Body" : "🎮 Toys"}
                      </p>
                      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                        {items.map((acc) => {
                          const owned = buddy.ownedAccessories.includes(acc.name);
                          const equipped = buddy.equippedAccessories.includes(acc.name);
                          const canAfford = buddy.totalXP >= acc.xpCost;
                          return (
                            <motion.button
                              key={acc.name}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => owned ? toggleAccessory(acc.name) : buyAccessory(acc.name)}
                              className={`p-3 rounded-xl border-2 text-center transition-all ${
                                equipped
                                  ? "border-kk-primary bg-kk-primary/10 shadow-sm"
                                  : owned
                                  ? "border-kk-success bg-kk-success-light"
                                  : canAfford
                                  ? "border-kk-border hover:border-kk-primary bg-white hover:shadow-sm"
                                  : "border-kk-border bg-gray-50 opacity-50 cursor-not-allowed"
                              }`}
                            >
                              <span className="text-2xl block">{acc.emoji}</span>
                              <span className="text-[10px] font-medium block mt-1 truncate">{acc.name}</span>
                              {owned ? (
                                <span className={`text-[10px] font-bold ${equipped ? "text-kk-primary" : "text-kk-success"}`}>
                                  {equipped ? "Remove" : "Equip"}
                                </span>
                              ) : (
                                <span className={`text-[10px] ${canAfford ? "text-kk-primary font-bold" : "text-kk-text-muted"}`}>
                                  {acc.xpCost} XP
                                </span>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ════════ HABITAT TAB ════════ */}
          {activeTab === "habitat" && (
            <div className="space-y-5">
              {/* Current room preview */}
              <div className={`bg-gradient-to-br ${habitat.bg} rounded-3xl p-8 text-center relative overflow-hidden min-h-[200px]`}>
                <div className="absolute inset-0 pointer-events-none">
                  {habitat.elements.map((el, i) => (
                    <motion.div key={i} animate={{ y: [0, -10, 0] }} transition={{ duration: 3 + i, repeat: Infinity }}
                      className="absolute text-3xl" style={{ top: `${20 + i * 20}%`, left: `${10 + i * 22}%`, opacity: 0.4 }}>
                      {el}
                    </motion.div>
                  ))}
                </div>
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2.5, repeat: Infinity }} className="text-6xl mb-2 relative z-10">
                  {stage.emoji}
                </motion.div>
                <p className="text-sm font-bold text-kk-text-primary relative z-10">{habitat.emoji} {habitat.name}</p>
                <p className="text-xs text-kk-text-muted relative z-10">Current room</p>
              </div>

              {/* Room shop */}
              <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-sm border border-kk-border">
                <h4 className="text-sm font-bold text-kk-text-primary mb-4">🏡 Rooms</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {BUDDY_HABITATS.map((hab) => {
                    const owned = buddy.ownedHabitats.includes(hab.id);
                    const isCurrent = buddy.currentHabitat === hab.id;
                    const canAfford = buddy.totalXP >= hab.cost;
                    return (
                      <motion.button
                        key={hab.id}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => owned ? setHabitat(hab.id) : (canAfford && buyHabitat(hab.id))}
                        className={`p-4 rounded-2xl border-2 text-left transition-all ${
                          isCurrent
                            ? "border-kk-primary bg-kk-primary/5 shadow-sm"
                            : owned
                            ? "border-kk-success bg-kk-success-light/50 hover:shadow-sm"
                            : canAfford
                            ? "border-kk-border hover:border-kk-primary bg-white"
                            : "border-kk-border bg-gray-50 opacity-50"
                        }`}
                      >
                        <div className={`h-16 rounded-xl bg-gradient-to-br ${hab.bg} flex items-center justify-center gap-1 mb-3`}>
                          {hab.elements.map((el, i) => (
                            <span key={i} className="text-lg">{el}</span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-bold">{hab.emoji} {hab.name}</p>
                            {isCurrent && <p className="text-[10px] text-kk-primary font-bold">Active ✓</p>}
                            {!owned && <p className="text-[10px] text-kk-text-muted">{hab.cost === 0 ? "Free" : `${hab.cost} XP`}</p>}
                            {owned && !isCurrent && <p className="text-[10px] text-kk-success font-bold">Tap to move in</p>}
                          </div>
                          {!owned && hab.cost > 0 && (
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${canAfford ? "bg-kk-primary/10 text-kk-primary" : "bg-gray-100 text-kk-text-muted"}`}>
                              🔒 {hab.cost} XP
                            </span>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ════════ DIARY TAB ════════ */}
          {activeTab === "diary" && (
            <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-sm border border-kk-border">
              <h4 className="text-sm font-bold text-kk-text-primary mb-4">📔 {buddy.name || stage.name}&apos;s Diary</h4>
              {buddy.diary.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-4xl mb-3">📖</p>
                  <p className="text-sm text-kk-text-muted">No entries yet! Complete tasks to fill the diary.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                  {buddy.diary.map((entry) => (
                    <motion.div
                      key={entry.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex gap-3 p-3 rounded-xl ${
                        entry.type === "evolution" ? "bg-kk-primary/5 border border-kk-primary/20" :
                        entry.type === "milestone" ? "bg-kk-warning/10 border border-kk-warning/20" :
                        "bg-kk-surface-alt"
                      }`}
                    >
                      <span className="text-xl flex-shrink-0">{entry.emoji}</span>
                      <div className="min-w-0">
                        <p className="text-sm text-kk-text-primary">{entry.text}</p>
                        <p className="text-[10px] text-kk-text-muted mt-0.5">{entry.date}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ════════ STATS TAB ════════ */}
          {activeTab === "stats" && (
            <div className="space-y-4">
              {/* Buddy Bio Card */}
              <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-sm border border-kk-border">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stage.bg} flex items-center justify-center text-3xl`}>
                    {stage.emoji}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-kk-text-primary">{buddy.name || stage.name}</h4>
                    <p className="text-xs text-kk-text-muted">Stage: {stage.name} • Personality: {stage.personality}</p>
                    <p className="text-xs text-kk-text-muted">Born: {new Date(buddy.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: "Total XP", value: buddy.totalXP, icon: "⚡", color: "text-kk-primary" },
                    { label: "Tasks Done", value: buddy.totalTasksCompleted, icon: "✅", color: "text-kk-success" },
                    { label: "Today", value: buddy.tasksCompletedToday, icon: "📅", color: "text-kk-secondary" },
                    { label: "Accessories", value: buddy.ownedAccessories.length, icon: "👗", color: "text-kk-creative" },
                    { label: "Rooms", value: buddy.ownedHabitats.length, icon: "🏠", color: "text-amber-500" },
                    { label: "Diary Entries", value: buddy.diary.length, icon: "📝", color: "text-indigo-500" },
                    { label: "Happiness", value: `${Math.round(buddy.happiness)}%`, icon: "💕", color: "text-pink-500" },
                    { label: "Stage", value: `${BUDDY_STAGES.indexOf(stage) + 1}/${BUDDY_STAGES.length}`, icon: "🌟", color: "text-kk-warning" },
                  ].map((stat) => (
                    <div key={stat.label} className="p-3 rounded-xl bg-kk-surface-alt text-center">
                      <p className="text-lg mb-0.5">{stat.icon}</p>
                      <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
                      <p className="text-[10px] text-kk-text-muted">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Personality traits */}
              <div className="bg-white rounded-2xl lg:rounded-3xl p-5 shadow-sm border border-kk-border">
                <h4 className="text-sm font-bold text-kk-text-primary mb-3">🧬 Personality Traits</h4>
                <div className="flex flex-wrap gap-2">
                  {getPersonalityTraits(buddy).map((trait) => (
                    <span key={trait.label} className={`px-3 py-1.5 rounded-full text-xs font-medium ${trait.color}`}>
                      {trait.emoji} {trait.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ── Stat Bar subcomponent ── */
function StatBar({ label, value, emoji, color }: { label: string; value: number; emoji: string; color: string }) {
  return (
    <div className="bg-white rounded-xl p-3 shadow-sm border border-kk-border text-center">
      <span className="text-lg">{emoji}</span>
      <div className="h-2 bg-kk-surface-alt rounded-full mt-1.5 mb-1 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <p className="text-[10px] text-kk-text-muted">{label}</p>
      <p className="text-xs font-bold text-kk-text-primary">{Math.round(value)}%</p>
    </div>
  );
}

/* ── Personality trait derivation ── */
function getPersonalityTraits(buddy: { totalTasksCompleted: number; totalXP: number; happiness: number; diary: unknown[]; ownedAccessories: string[] }) {
  const traits = [];
  if (buddy.totalTasksCompleted >= 10) traits.push({ label: "Hard Worker", emoji: "💪", color: "bg-blue-100 text-blue-700" });
  if (buddy.totalTasksCompleted >= 50) traits.push({ label: "Task Master", emoji: "🏆", color: "bg-yellow-100 text-yellow-700" });
  if (buddy.totalXP >= 500) traits.push({ label: "Brainiac", emoji: "🧠", color: "bg-purple-100 text-purple-700" });
  if (buddy.happiness > 80) traits.push({ label: "Joyful", emoji: "😄", color: "bg-pink-100 text-pink-700" });
  if (buddy.diary.length >= 10) traits.push({ label: "Storyteller", emoji: "📚", color: "bg-indigo-100 text-indigo-700" });
  if (buddy.ownedAccessories.length >= 5) traits.push({ label: "Fashionista", emoji: "👗", color: "bg-rose-100 text-rose-700" });
  if (traits.length === 0) traits.push({ label: "Newborn", emoji: "🌱", color: "bg-green-100 text-green-700" });
  return traits;
}
