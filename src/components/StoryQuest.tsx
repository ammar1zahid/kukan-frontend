"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ═══════════════════════════════════════════════════════
   STORY QUEST — Episodic Adventure Learning
   Kids progress through story chapters by answering questions.
   Each chapter unlocks new parts of an ongoing story.
   ═══════════════════════════════════════════════════════ */

interface Chapter {
  id: number;
  title: string;
  scene: string;
  illustration: string;
  narrative: string;
  challenge: {
    question: string;
    options: string[];
    correct: number;
    explanation: string;
  };
  reward: { xp: number; item: string; itemEmoji: string };
}

const STORIES: { id: string; title: string; theme: string; emoji: string; gradient: string; chapters: Chapter[] }[] = [
  {
    id: "space",
    title: "The Star Explorer",
    theme: "Space & Science",
    emoji: "🚀",
    gradient: "from-indigo-500 to-purple-600",
    chapters: [
      {
        id: 1, title: "Liftoff!", scene: "🌍→🚀",
        illustration: "🚀🌟✨🪐",
        narrative: "Captain, welcome aboard the StarSpark! We're blasting off from Earth to explore the galaxy. The ship's computer says we need to set our course. First stop: the closest star to Earth (other than the Sun)!",
        challenge: { question: "What is the nearest star to Earth (besides the Sun)?", options: ["Sirius", "Proxima Centauri", "Alpha Centauri", "Betelgeuse"], correct: 1, explanation: "Proxima Centauri is about 4.24 light-years away — the closest star to our Sun!" },
        reward: { xp: 40, item: "Star Map", itemEmoji: "🗺️" },
      },
      {
        id: 2, title: "The Red Planet", scene: "🚀→🔴",
        illustration: "🔴🏔️🤖🛸",
        narrative: "Amazing piloting! We've reached Mars — the Red Planet. Our rover has found something interesting in the soil. To analyze it, we need to know more about Mars...",
        challenge: { question: "Why is Mars called the Red Planet?", options: ["It's very hot", "Iron oxide (rust) in soil", "It's close to the Sun", "The sky is red"], correct: 1, explanation: "Mars looks red because its soil contains iron oxide — basically rust!" },
        reward: { xp: 50, item: "Mars Crystal", itemEmoji: "💎" },
      },
      {
        id: 3, title: "Jupiter's Storm", scene: "🔴→🪐",
        illustration: "🪐🌀⚡🛰️",
        narrative: "We're orbiting Jupiter — the biggest planet! A massive storm is raging on its surface. The ship's sensors detect the Great Red Spot. How big is this storm?",
        challenge: { question: "Jupiter's Great Red Spot is...", options: ["Smaller than Earth", "About Earth's size", "Bigger than Earth", "Same as Mars"], correct: 2, explanation: "The Great Red Spot is SO big that about 1.3 Earths could fit inside it!" },
        reward: { xp: 60, item: "Storm Shield", itemEmoji: "🛡️" },
      },
      {
        id: 4, title: "Ring World", scene: "🪐→💫",
        illustration: "💫🪐✨🌙",
        narrative: "Saturn is breathtaking! Those beautiful rings are shimmering in the starlight. Our scientist wants to collect a ring sample. But first — what are Saturn's rings made of?",
        challenge: { question: "Saturn's rings are mainly made of...", options: ["Gas clouds", "Fire and lava", "Ice and rock", "Liquid metal"], correct: 2, explanation: "Saturn's rings are mostly made of chunks of ice and rock, ranging from tiny grains to huge boulders!" },
        reward: { xp: 70, item: "Ring Fragment", itemEmoji: "💍" },
      },
      {
        id: 5, title: "Home Again!", scene: "💫→🌍",
        illustration: "🌍🎉🏆🌈",
        narrative: "What an incredible journey! We've explored 4 planets and collected amazing items. As we return to Earth, one final question to earn your Explorer rank...",
        challenge: { question: "How many planets are in our solar system?", options: ["7", "8", "9", "10"], correct: 1, explanation: "There are 8 planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune!" },
        reward: { xp: 100, item: "Explorer Badge", itemEmoji: "🏅" },
      },
    ],
  },
  {
    id: "ocean",
    title: "Deep Sea Diver",
    theme: "Ocean & Nature",
    emoji: "🐙",
    gradient: "from-cyan-500 to-blue-600",
    chapters: [
      {
        id: 1, title: "Into the Blue", scene: "🏖️→🌊",
        illustration: "🌊🐠🐚🏊",
        narrative: "Welcome to the OceanSub! We're diving beneath the waves to discover ocean secrets. The water gets darker as we go deeper. How deep is the deepest part of the ocean?",
        challenge: { question: "The deepest ocean trench (Mariana Trench) is about...", options: ["1 km deep", "5 km deep", "11 km deep", "20 km deep"], correct: 2, explanation: "The Mariana Trench is about 11 kilometers deep — deeper than Mount Everest is tall!" },
        reward: { xp: 40, item: "Dive Goggles", itemEmoji: "🥽" },
      },
      {
        id: 2, title: "Coral Kingdom", scene: "🌊→🪸",
        illustration: "🪸🐠🐡🦀",
        narrative: "We've found a beautiful coral reef! It's like an underwater city full of colorful fish. The reef ecosystem needs our help — let's learn about it!",
        challenge: { question: "Coral reefs are sometimes called...", options: ["Water mountains", "Rainforests of the sea", "Stone gardens", "Sea deserts"], correct: 1, explanation: "Coral reefs are called 'rainforests of the sea' because they support 25% of all marine life!" },
        reward: { xp: 50, item: "Coral Shell", itemEmoji: "🐚" },
      },
      {
        id: 3, title: "Whale Song", scene: "🪸→🐋",
        illustration: "🐋🎵🌊💙",
        narrative: "A massive blue whale is singing nearby! Its calls can travel thousands of miles through the ocean. How big can a blue whale get?",
        challenge: { question: "A blue whale can be as long as...", options: ["A car (5m)", "A bus (12m)", "A basketball court (30m)", "A soccer field (100m)"], correct: 2, explanation: "Blue whales can grow up to 30 meters long — about the length of a basketball court!" },
        reward: { xp: 60, item: "Whale Song Crystal", itemEmoji: "🔮" },
      },
      {
        id: 4, title: "The Dark Zone", scene: "🐋→🦑",
        illustration: "🦑👀💡🔦",
        narrative: "We're entering the deep dark zone where no sunlight reaches! Strange creatures with glowing lights live here. Some fish make their own light — what's that called?",
        challenge: { question: "Animals that make their own light use...", options: ["Solar power", "Bioluminescence", "Electricity", "Reflection"], correct: 1, explanation: "Bioluminescence is a chemical reaction in the animal's body that produces light — like a living lantern!" },
        reward: { xp: 70, item: "Glow Gem", itemEmoji: "✨" },
      },
      {
        id: 5, title: "Surface!", scene: "🦑→🏖️",
        illustration: "🏖️🎊🏆🌅",
        narrative: "We're surfacing with all our incredible discoveries! The ocean holds more mysteries than we can imagine. One last challenge for your Deep Diver rank...",
        challenge: { question: "What percentage of Earth's surface is ocean?", options: ["About 50%", "About 60%", "About 70%", "About 80%"], correct: 2, explanation: "About 71% of Earth's surface is covered by ocean — that's why Earth looks blue from space!" },
        reward: { xp: 100, item: "Deep Diver Badge", itemEmoji: "🏅" },
      },
    ],
  },
  {
    id: "time",
    title: "Time Traveler",
    theme: "History & Culture",
    emoji: "⏰",
    gradient: "from-amber-500 to-red-600",
    chapters: [
      {
        id: 1, title: "Ancient Egypt", scene: "⏰→🏛️",
        illustration: "🏛️🐫🌅🗿",
        narrative: "The time machine has taken us to Ancient Egypt! The pyramids are being built right in front of us. The Great Pyramid is one of the Seven Wonders of the Ancient World!",
        challenge: { question: "The Great Pyramid was built for...", options: ["A school", "A market", "A pharaoh's tomb", "A temple"], correct: 2, explanation: "The Great Pyramid of Giza was built as a tomb for Pharaoh Khufu about 4,500 years ago!" },
        reward: { xp: 40, item: "Pharaoh's Scroll", itemEmoji: "📜" },
      },
      {
        id: 2, title: "Dinosaur World", scene: "🏛️→🦕",
        illustration: "🦕🌋🦖🌿",
        narrative: "We jumped way back to 65 million years ago! Dinosaurs roam everywhere. A friendly Triceratops walks by. Let's learn about these amazing creatures!",
        challenge: { question: "Dinosaurs went extinct because of...", options: ["Too much rain", "An asteroid impact", "They got too big", "Humans"], correct: 1, explanation: "A massive asteroid hit Earth about 66 million years ago, causing climate changes that wiped out the dinosaurs!" },
        reward: { xp: 50, item: "Dino Tooth", itemEmoji: "🦷" },
      },
      {
        id: 3, title: "Medieval Castle", scene: "🦕→🏰",
        illustration: "🏰⚔️👑🐉",
        narrative: "Welcome to medieval times! A grand castle towers above us, with knights training in the courtyard. The king has a challenge for you!",
        challenge: { question: "In medieval times, a 'moat' around a castle was...", options: ["A tall wall", "A water-filled ditch", "A garden", "A road"], correct: 1, explanation: "A moat is a deep, wide ditch filled with water surrounding a castle — it made attacking much harder!" },
        reward: { xp: 60, item: "Knight's Shield", itemEmoji: "🛡️" },
      },
      {
        id: 4, title: "Moon Landing", scene: "🏰→🌙",
        illustration: "🌙👨‍🚀🚀🇺🇸",
        narrative: "We've jumped to 1969! We're watching the first humans land on the Moon. It's one of humanity's greatest achievements!",
        challenge: { question: "Who was the first person to walk on the Moon?", options: ["Buzz Aldrin", "Neil Armstrong", "Yuri Gagarin", "John Glenn"], correct: 1, explanation: "Neil Armstrong was the first person to walk on the Moon on July 20, 1969!" },
        reward: { xp: 70, item: "Moon Rock", itemEmoji: "🌑" },
      },
      {
        id: 5, title: "Return to Present", scene: "🌙→🏠",
        illustration: "🏠🎉🏆⏰",
        narrative: "What an amazing journey through time! From pyramids to the Moon — you've learned so much. Final question for your Time Traveler rank!",
        challenge: { question: "About how old is planet Earth?", options: ["1 million years", "1 billion years", "4.5 billion years", "100 billion years"], correct: 2, explanation: "Earth is about 4.5 billion years old — that's 4,500,000,000 years!" },
        reward: { xp: 100, item: "Time Traveler Badge", itemEmoji: "🏅" },
      },
    ],
  },
];

interface StoryQuestProps {
  onXPGain: (xp: number) => void;
}

export default function StoryQuest({ onXPGain }: StoryQuestProps) {
  const [activeStory, setActiveStory] = useState<string | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [storyPhase, setStoryPhase] = useState<"narrative" | "challenge" | "reward">("narrative");
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [collectedItems, setCollectedItems] = useState<string[]>([]);

  /* persistent progress */
  const getProgress = useCallback((storyId: string): number => {
    if (typeof window === "undefined") return 0;
    return parseInt(localStorage.getItem(`kk_sq_${storyId}`) || "0", 10);
  }, []);

  const saveProgress = useCallback((storyId: string, chapter: number) => {
    localStorage.setItem(`kk_sq_${storyId}`, String(chapter));
  }, []);

  const story = STORIES.find((s) => s.id === activeStory);
  const chapter = story?.chapters[chapterIdx];

  function startStory(storyId: string) {
    const progress = getProgress(storyId);
    setActiveStory(storyId);
    setChapterIdx(progress);
    setStoryPhase("narrative");
    setAnswered(false);
    setSelected(null);
  }

  function handleAnswer(idx: number) {
    if (answered || !chapter) return;
    setSelected(idx);
    setAnswered(true);
    setTimeout(() => {
      setStoryPhase("reward");
      if (idx === chapter.challenge.correct) {
        onXPGain(chapter.reward.xp);
        setCollectedItems((prev) => [...prev, chapter.reward.itemEmoji]);
      }
    }, 1000);
  }

  function nextChapter() {
    if (!story) return;
    const nextIdx = chapterIdx + 1;
    saveProgress(story.id, nextIdx);
    if (nextIdx >= story.chapters.length) {
      setActiveStory(null);
      setChapterIdx(0);
    } else {
      setChapterIdx(nextIdx);
      setStoryPhase("narrative");
      setAnswered(false);
      setSelected(null);
    }
  }

  /* ── Story selection hub ── */
  if (!activeStory) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-kk-text-primary flex items-center gap-2">📖 Story Quests</h3>
            <p className="text-sm text-kk-text-muted">Epic adventures where learning unlocks the story!</p>
          </div>
          {collectedItems.length > 0 && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200">
              <span className="text-xs font-bold text-amber-700">🎒 {collectedItems.length} items</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STORIES.map((s, i) => {
            const progress = getProgress(s.id);
            const pct = Math.round((progress / s.chapters.length) * 100);
            const isComplete = progress >= s.chapters.length;

            return (
              <motion.button
                key={s.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => startStory(s.id)}
                className="text-left rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-all"
              >
                <div className={`bg-gradient-to-r ${s.gradient} p-4 text-white`}>
                  <motion.span
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                    className="text-3xl block mb-2"
                  >
                    {s.emoji}
                  </motion.span>
                  <h4 className="font-bold text-base">{s.title}</h4>
                  <p className="text-xs text-white/70">{s.theme}</p>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-kk-text-muted">{s.chapters.length} chapters</span>
                    <span className={`font-bold ${isComplete ? "text-emerald-600" : "text-kk-primary"}`}>
                      {isComplete ? "✅ Complete" : `${pct}%`}
                    </span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full bg-gradient-to-r ${s.gradient}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ── Active story chapter ── */
  if (!story || !chapter) return null;

  return (
    <div>
      <button onClick={() => setActiveStory(null)} className="mb-4 text-sm text-kk-text-muted hover:text-kk-primary font-medium flex items-center gap-1">
        ← Back to Stories
      </button>

      <div className="bg-white rounded-2xl lg:rounded-3xl border border-kk-border shadow-sm overflow-hidden">
        {/* Chapter header */}
        <div className={`bg-gradient-to-r ${story.gradient} p-5 text-white`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/70 font-medium mb-0.5">Chapter {chapter.id} of {story.chapters.length}</p>
              <h3 className="text-lg font-black">{chapter.title}</h3>
            </div>
            <div className="text-3xl">{chapter.scene}</div>
          </div>
          <div className="flex gap-1 mt-3">
            {story.chapters.map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full ${i <= chapterIdx ? "bg-white" : "bg-white/30"}`} />
            ))}
          </div>
        </div>

        <div className="p-5 lg:p-6">
          <AnimatePresence mode="wait">
            {/* ── Narrative phase ── */}
            {storyPhase === "narrative" && (
              <motion.div key="narrative" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="text-center mb-5">
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="text-4xl mb-3 tracking-widest"
                  >
                    {chapter.illustration}
                  </motion.div>
                </div>
                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-5 border border-amber-100 mb-5">
                  <p className="text-sm text-kk-text-primary leading-relaxed">{chapter.narrative}</p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setStoryPhase("challenge")}
                  className={`w-full py-3.5 rounded-xl bg-gradient-to-r ${story.gradient} text-white font-bold shadow-md hover:shadow-lg transition-all`}
                >
                  Accept Challenge! ⚔️
                </motion.button>
              </motion.div>
            )}

            {/* ── Challenge phase ── */}
            {storyPhase === "challenge" && (
              <motion.div key="challenge" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="bg-kk-surface-alt rounded-xl p-5 mb-4">
                  <p className="text-sm font-semibold text-kk-text-primary">{chapter.challenge.question}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {chapter.challenge.options.map((opt, i) => {
                    let cls = "bg-white border-2 border-gray-200 hover:border-kk-primary";
                    if (answered && i === chapter.challenge.correct) cls = "bg-emerald-100 border-2 border-emerald-400 text-emerald-800";
                    else if (answered && i === selected) cls = "bg-red-100 border-2 border-red-400 text-red-700";
                    return (
                      <motion.button key={i} whileTap={{ scale: 0.96 }} onClick={() => handleAnswer(i)} disabled={answered}
                        className={`py-3 px-4 rounded-xl text-sm font-medium transition-all text-left ${cls}`}>
                        <span className="w-6 h-6 inline-flex items-center justify-center rounded-lg bg-gray-100 text-xs font-bold mr-2">
                          {String.fromCharCode(65 + i)}
                        </span>
                        {opt}
                      </motion.button>
                    );
                  })}
                </div>
                {answered && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-100 text-sm text-blue-700">
                    💡 {chapter.challenge.explanation}
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ── Reward phase ── */}
            {storyPhase === "reward" && (
              <motion.div key="reward" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4">
                {selected === chapter.challenge.correct ? (
                  <>
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }} className="text-5xl mb-3">🎉</motion.div>
                    <h4 className="text-lg font-black text-emerald-700 mb-1">Correct!</h4>
                    <div className="flex items-center justify-center gap-3 mt-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-sm font-bold">⭐ +{chapter.reward.xp} XP</span>
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-100 text-amber-700 text-sm font-bold">{chapter.reward.itemEmoji} {chapter.reward.item}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-5xl mb-3">💪</div>
                    <h4 className="text-lg font-black text-amber-700 mb-1">Not quite!</h4>
                    <p className="text-sm text-kk-text-secondary">The correct answer was: <b>{chapter.challenge.options[chapter.challenge.correct]}</b></p>
                  </>
                )}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={nextChapter}
                  className={`mt-5 px-8 py-3 rounded-xl bg-gradient-to-r ${story.gradient} text-white font-bold shadow-md`}
                >
                  {chapterIdx + 1 >= story.chapters.length ? "🏆 Finish Story!" : "Next Chapter →"}
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
