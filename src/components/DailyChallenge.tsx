"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";

/* ── Daily Challenge Types ── */
interface Challenge {
  id: string;
  title: string;
  emoji: string;
  type: "quiz_streak" | "speed_round" | "word_chain" | "pattern_builder" | "fact_finder";
  description: string;
  xpReward: number;
  difficulty: "easy" | "medium" | "hard";
}

const DAILY_CHALLENGES: Challenge[] = [
  { id: "dc-1", title: "Lightning Quiz", emoji: "⚡", type: "quiz_streak", description: "Answer 5 questions in a row without mistakes!", xpReward: 80, difficulty: "medium" },
  { id: "dc-2", title: "Speed Thinker", emoji: "🏎️", type: "speed_round", description: "Solve 8 math problems in 60 seconds!", xpReward: 100, difficulty: "hard" },
  { id: "dc-3", title: "Word Chain", emoji: "🔗", type: "word_chain", description: "Build the longest word chain you can!", xpReward: 60, difficulty: "easy" },
  { id: "dc-4", title: "Pattern Wizard", emoji: "🌀", type: "pattern_builder", description: "Complete 3 pattern puzzles perfectly!", xpReward: 90, difficulty: "medium" },
  { id: "dc-5", title: "Fact Explorer", emoji: "🔭", type: "fact_finder", description: "Learn 3 amazing facts and answer questions!", xpReward: 70, difficulty: "easy" },
  { id: "dc-6", title: "Mega Brain", emoji: "🧠", type: "quiz_streak", description: "Answer 8 mixed questions — no timer, be accurate!", xpReward: 120, difficulty: "hard" },
  { id: "dc-7", title: "Number Ninja", emoji: "🥷", type: "speed_round", description: "Beat 6 multiplication challenges in 45 seconds!", xpReward: 110, difficulty: "hard" },
];

/* ── Quiz questions pool ── */
const quizPool = [
  { q: "What planet is closest to the Sun?", opts: ["Venus", "Mercury", "Mars", "Earth"], correct: 1 },
  { q: "How many legs does a spider have?", opts: ["6", "8", "10", "4"], correct: 1 },
  { q: "What gas do plants breathe in?", opts: ["Oxygen", "Nitrogen", "CO₂", "Helium"], correct: 2 },
  { q: "Which ocean is the largest?", opts: ["Atlantic", "Indian", "Pacific", "Arctic"], correct: 2 },
  { q: "What is 9 × 7?", opts: ["56", "63", "72", "54"], correct: 1 },
  { q: "How many continents are there?", opts: ["5", "6", "7", "8"], correct: 2 },
  { q: "What color is a ruby?", opts: ["Blue", "Green", "Red", "Yellow"], correct: 2 },
  { q: "Which animal is the tallest?", opts: ["Elephant", "Giraffe", "Bear", "Horse"], correct: 1 },
  { q: "What is the capital of France?", opts: ["London", "Berlin", "Paris", "Rome"], correct: 2 },
  { q: "How many sides does a pentagon have?", opts: ["4", "5", "6", "7"], correct: 1 },
  { q: "What is 12 × 11?", opts: ["121", "132", "144", "122"], correct: 1 },
  { q: "Which is the smallest planet?", opts: ["Mars", "Mercury", "Pluto", "Venus"], correct: 1 },
  { q: "What is the boiling point of water?", opts: ["90°C", "100°C", "110°C", "80°C"], correct: 1 },
  { q: "What do bees make?", opts: ["Milk", "Honey", "Sugar", "Wax"], correct: 1 },
  { q: "How many bones in the human body?", opts: ["106", "206", "306", "156"], correct: 1 },
];

/* ── Pattern puzzles ── */
const patterns = [
  { sequence: ["🔴", "🔵", "🔴", "🔵", "🔴"], answer: "🔵", options: ["🔵", "🔴", "🟢", "🟡"] },
  { sequence: ["1", "3", "5", "7"], answer: "9", options: ["8", "9", "10", "11"] },
  { sequence: ["🌕", "🌖", "🌗", "🌘"], answer: "🌑", options: ["🌑", "🌕", "☀️", "🌙"] },
  { sequence: ["A", "C", "E", "G"], answer: "I", options: ["H", "I", "J", "K"] },
  { sequence: ["2", "4", "8", "16"], answer: "32", options: ["24", "28", "32", "36"] },
  { sequence: ["🐱", "🐶", "🐱", "🐶", "🐱"], answer: "🐶", options: ["🐱", "🐶", "🐰", "🐸"] },
];

/* ── Fun facts ── */
const facts = [
  { fact: "Octopuses have 3 hearts and blue blood!", q: "How many hearts does an octopus have?", opts: ["1", "2", "3", "4"], correct: 2 },
  { fact: "Honey never spoils — 3,000-year-old honey was found edible!", q: "Can honey spoil?", opts: ["Yes, in a week", "Yes, in a year", "Never", "In 10 years"], correct: 2 },
  { fact: "A day on Venus is longer than its year!", q: "What's special about Venus's day?", opts: ["It's very short", "Longer than its year", "Same as Earth", "Has no day"], correct: 1 },
  { fact: "Dolphins sleep with one eye open!", q: "How do dolphins sleep?", opts: ["Both eyes closed", "One eye open", "They don't sleep", "Standing up"], correct: 1 },
  { fact: "The Eiffel Tower grows 6 inches taller in summer!", q: "What happens to metal in heat?", opts: ["Shrinks", "Expands", "Stays same", "Melts"], correct: 1 },
  { fact: "Bananas are berries, but strawberries aren't!", q: "Which is technically a berry?", opts: ["Strawberry", "Banana", "Apple", "Cherry"], correct: 1 },
];

interface DailyChallengeProps {
  onXPGain: (xp: number) => void;
}

export default function DailyChallenge({ onXPGain }: DailyChallengeProps) {
  /* Get today's challenge (deterministic by date) */
  const todayIdx = new Date().getDate() % DAILY_CHALLENGES.length;
  const challenge = DAILY_CHALLENGES[todayIdx];

  const [phase, setPhase] = useState<"intro" | "playing" | "complete">("intro");
  const [completed, setCompleted] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!sessionStorage.getItem(`kk_dc_${new Date().toDateString()}`);
  });

  /* ── Quiz streak state ── */
  const [quizQuestions] = useState(() => {
    const shuffled = [...quizPool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, challenge.type === "quiz_streak" && challenge.difficulty === "hard" ? 8 : 5);
  });
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);

  /* ── Speed round state ── */
  const [speedTimeLeft, setSpeedTimeLeft] = useState(challenge.difficulty === "hard" ? 45 : 60);
  const [speedScore, setSpeedScore] = useState(0);
  const [speedQ, setSpeedQ] = useState(() => genMathQ());
  const [speedAnswered, setSpeedAnswered] = useState(false);
  const [speedSelected, setSpeedSelected] = useState<number | null>(null);
  const speedTotal = challenge.difficulty === "hard" ? 6 : 8;

  /* ── Pattern state ── */
  const [patternIdx, setPatternIdx] = useState(0);
  const [patternCorrect, setPatternCorrect] = useState(0);
  const [patternAnswered, setPatternAnswered] = useState(false);
  const patternQ = patterns[patternIdx % patterns.length];

  /* ── Fact state ── */
  const [factIdx, setFactIdx] = useState(0);
  const [factPhase, setFactPhase] = useState<"read" | "quiz">("read");
  const [factCorrect, setFactCorrect] = useState(0);
  const [factAnswered, setFactAnswered] = useState(false);
  const currentFact = facts[factIdx % facts.length];

  /* ── Word chain state ── */
  const [chainWords, setChainWords] = useState<string[]>([]);
  const [chainInput, setChainInput] = useState("");
  const [chainError, setChainError] = useState("");
  const chainTimer = useRef<NodeJS.Timeout | null>(null);
  const [chainTimeLeft, setChainTimeLeft] = useState(90);

  const finalScore = useRef(0);

  function genMathQ() {
    const a = Math.floor(Math.random() * 12) + 2;
    const b = Math.floor(Math.random() * 12) + 2;
    const ops = [
      { sym: "+", fn: (x: number, y: number) => x + y },
      { sym: "-", fn: (x: number, y: number) => x - y },
      { sym: "×", fn: (x: number, y: number) => x * y },
    ];
    const op = ops[Math.floor(Math.random() * ops.length)];
    const ans = op.fn(a, b);
    const opts = [ans];
    while (opts.length < 4) {
      const w = ans + Math.floor(Math.random() * 20) - 10;
      if (!opts.includes(w) && w !== ans) opts.push(w);
    }
    return { text: `${a} ${op.sym} ${b}`, answer: ans, options: opts.sort(() => Math.random() - 0.5) };
  }

  /* ── Speed timer ── */
  useEffect(() => {
    if (phase !== "playing" || challenge.type !== "speed_round") return;
    if (speedTimeLeft <= 0) {
      finishChallenge(speedScore, speedTotal);
      return;
    }
    const t = setInterval(() => setSpeedTimeLeft((s) => {
      if (s <= 1) { clearInterval(t); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, challenge.type]);

  /* ── Word chain timer ── */
  useEffect(() => {
    if (phase !== "playing" || challenge.type !== "word_chain") return;
    if (chainTimeLeft <= 0) {
      finishChallenge(chainWords.length, 10);
      return;
    }
    chainTimer.current = setInterval(() => setChainTimeLeft((t) => t - 1), 1000);
    return () => { if (chainTimer.current) clearInterval(chainTimer.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, chainTimeLeft, challenge.type]);

  const finishChallenge = useCallback((score: number, total: number) => {
    const pct = total > 0 ? score / total : 0;
    const xp = Math.round(challenge.xpReward * Math.max(pct, 0.2));
    finalScore.current = xp;
    setPhase("complete");
    setCompleted(true);
    sessionStorage.setItem(`kk_dc_${new Date().toDateString()}`, "1");
    onXPGain(xp);
  }, [challenge.xpReward, onXPGain]);

  /* ── Quiz handler ── */
  function handleQuizAnswer(idx: number) {
    if (quizAnswered) return;
    setQuizSelected(idx);
    setQuizAnswered(true);
    const isCorrect = idx === quizQuestions[quizIdx].correct;
    if (isCorrect) setQuizCorrect((c) => c + 1);

    setTimeout(() => {
      if (quizIdx + 1 >= quizQuestions.length) {
        finishChallenge(quizCorrect + (isCorrect ? 1 : 0), quizQuestions.length);
      } else {
        setQuizIdx((i) => i + 1);
        setQuizAnswered(false);
        setQuizSelected(null);
      }
    }, 800);
  }

  /* ── Speed handler ── */
  function handleSpeedAnswer(opt: number) {
    if (speedAnswered) return;
    setSpeedSelected(opt);
    setSpeedAnswered(true);
    const isCorrect = opt === speedQ.answer;
    const newScore = speedScore + (isCorrect ? 1 : 0);
    if (isCorrect) setSpeedScore(newScore);

    setTimeout(() => {
      if (newScore >= speedTotal || speedScore + 1 >= speedTotal) {
        finishChallenge(newScore, speedTotal);
      } else {
        setSpeedQ(genMathQ());
        setSpeedAnswered(false);
        setSpeedSelected(null);
      }
    }, 500);
  }

  /* ── Pattern handler ── */
  function handlePatternAnswer(ans: string) {
    if (patternAnswered) return;
    setPatternAnswered(true);
    const isCorrect = ans === patternQ.answer;
    const newCorrect = patternCorrect + (isCorrect ? 1 : 0);
    if (isCorrect) setPatternCorrect(newCorrect);

    setTimeout(() => {
      if (patternIdx + 1 >= 3) {
        finishChallenge(newCorrect, 3);
      } else {
        setPatternIdx((i) => i + 1);
        setPatternAnswered(false);
      }
    }, 800);
  }

  /* ── Fact handler ── */
  function handleFactAnswer(idx: number) {
    if (factAnswered) return;
    setFactAnswered(true);
    const isCorrect = idx === currentFact.correct;
    const newCorrect = factCorrect + (isCorrect ? 1 : 0);
    if (isCorrect) setFactCorrect(newCorrect);

    setTimeout(() => {
      if (factIdx + 1 >= 3) {
        finishChallenge(newCorrect, 3);
      } else {
        setFactIdx((i) => i + 1);
        setFactPhase("read");
        setFactAnswered(false);
      }
    }, 800);
  }

  /* ── Word chain handler ── */
  function handleChainSubmit(e: React.FormEvent) {
    e.preventDefault();
    const word = chainInput.trim().toUpperCase();
    if (word.length < 2) { setChainError("Too short!"); return; }
    if (chainWords.includes(word)) { setChainError("Already used!"); return; }
    if (chainWords.length > 0) {
      const lastWord = chainWords[chainWords.length - 1];
      if (word[0] !== lastWord[lastWord.length - 1]) {
        setChainError(`Must start with "${lastWord[lastWord.length - 1]}"!`);
        return;
      }
    }
    setChainWords([...chainWords, word]);
    setChainInput("");
    setChainError("");
  }

  const diffColors = {
    easy: "bg-emerald-100 text-emerald-700 border-emerald-300",
    medium: "bg-amber-100 text-amber-700 border-amber-300",
    hard: "bg-rose-100 text-rose-700 border-rose-300",
  };

  /* ═══════════════ RENDER ═══════════════ */
  return (
    <div className="bg-white rounded-2xl lg:rounded-3xl border border-kk-border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-yellow-400 via-orange-400 to-red-400 p-4 lg:p-5 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.span
              animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-3xl"
            >
              {challenge.emoji}
            </motion.span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-lg">Daily Challenge</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${diffColors[challenge.difficulty]}`}>
                  {challenge.difficulty}
                </span>
              </div>
              <p className="text-sm text-white/80">{challenge.title}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-black">+{challenge.xpReward}</p>
            <p className="text-[10px] text-white/70">MAX XP</p>
          </div>
        </div>
      </div>

      <div className="p-5 lg:p-6">
        {/* ── INTRO ── */}
        {phase === "intro" && (
          <div className="text-center py-4">
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-5xl mb-4"
            >
              {challenge.emoji}
            </motion.div>
            <h4 className="text-lg font-bold text-kk-text-primary mb-1">{challenge.title}</h4>
            <p className="text-sm text-kk-text-secondary mb-5 max-w-sm mx-auto">{challenge.description}</p>
            {completed ? (
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm">
                  ✅ Completed today!
                </span>
                <p className="text-xs text-kk-text-muted">Come back tomorrow for a new challenge!</p>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setPhase("playing")}
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold shadow-lg hover:shadow-xl transition-all"
              >
                🚀 Start Challenge
              </motion.button>
            )}
          </div>
        )}

        {/* ── QUIZ STREAK ── */}
        {phase === "playing" && challenge.type === "quiz_streak" && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-kk-text-secondary">
                Question {quizIdx + 1}/{quizQuestions.length}
              </span>
              <span className="text-sm font-bold text-emerald-600">{quizCorrect} correct</span>
            </div>
            <div className="flex gap-1 mb-4">
              {quizQuestions.map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full ${i < quizIdx ? "bg-kk-primary" : i === quizIdx ? "bg-kk-warning" : "bg-gray-200"}`} />
              ))}
            </div>
            <div className="bg-kk-surface-alt rounded-xl p-5 mb-4">
              <p className="text-base font-semibold text-kk-text-primary text-center">{quizQuestions[quizIdx].q}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {quizQuestions[quizIdx].opts.map((opt, i) => {
                let cls = "bg-white border-2 border-gray-200 hover:border-kk-primary";
                if (quizAnswered && i === quizQuestions[quizIdx].correct) cls = "bg-emerald-100 border-2 border-emerald-400 text-emerald-800";
                else if (quizAnswered && i === quizSelected) cls = "bg-red-100 border-2 border-red-400 text-red-700";
                return (
                  <motion.button key={i} whileTap={{ scale: 0.96 }} onClick={() => handleQuizAnswer(i)} disabled={quizAnswered}
                    className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${cls}`}>
                    {opt}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── SPEED ROUND ── */}
        {phase === "playing" && challenge.type === "speed_round" && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-kk-primary">{speedScore}/{speedTotal} solved</span>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${speedTimeLeft > 15 ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700 animate-pulse"}`}>
                ⏱ {speedTimeLeft}s
              </span>
            </div>
            <div className="bg-kk-surface-alt rounded-xl p-6 text-center mb-4">
              <p className="text-3xl font-black text-kk-text-primary">{speedQ.text} = ?</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {speedQ.options.map((opt, i) => {
                let cls = "bg-white border-2 border-gray-200 hover:border-kk-secondary";
                if (speedAnswered && opt === speedQ.answer) cls = "bg-emerald-100 border-2 border-emerald-400";
                else if (speedAnswered && opt === speedSelected) cls = "bg-red-100 border-2 border-red-400";
                return (
                  <motion.button key={i} whileTap={{ scale: 0.95 }} onClick={() => handleSpeedAnswer(opt)} disabled={speedAnswered}
                    className={`py-3.5 rounded-xl text-lg font-bold transition-all ${cls}`}>
                    {opt}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── PATTERN BUILDER ── */}
        {phase === "playing" && challenge.type === "pattern_builder" && (
          <div>
            <p className="text-sm font-medium text-kk-text-secondary mb-3">Pattern {patternIdx + 1}/3 — What comes next?</p>
            <div className="flex justify-center gap-3 mb-5 flex-wrap">
              {patternQ.sequence.map((item, i) => (
                <div key={i} className="w-12 h-12 rounded-xl bg-white border-2 border-gray-200 flex items-center justify-center text-xl font-bold">
                  {item}
                </div>
              ))}
              <div className="w-12 h-12 rounded-xl border-2 border-dashed border-kk-primary flex items-center justify-center text-xl text-kk-primary font-bold">?</div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {patternQ.options.map((opt) => (
                <motion.button key={opt} whileTap={{ scale: 0.92 }} onClick={() => handlePatternAnswer(opt)} disabled={patternAnswered}
                  className={`py-3 rounded-xl text-lg font-bold transition-all ${
                    patternAnswered && opt === patternQ.answer ? "bg-emerald-100 border-2 border-emerald-400" :
                    patternAnswered ? "bg-gray-100 border-2 border-gray-200" :
                    "bg-white border-2 border-gray-200 hover:border-kk-primary hover:shadow-md"
                  }`}>
                  {opt}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* ── FACT FINDER ── */}
        {phase === "playing" && challenge.type === "fact_finder" && (
          <div>
            <p className="text-sm font-medium text-kk-text-secondary mb-2">Fact {factIdx + 1}/3</p>
            {factPhase === "read" ? (
              <div className="text-center py-4">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 mb-4 border border-blue-100">
                  <span className="text-3xl block mb-2">📚</span>
                  <p className="text-base font-medium text-kk-text-primary leading-relaxed">{currentFact.fact}</p>
                </div>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => setFactPhase("quiz")}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-bold shadow-md">
                  Got it! Quiz me 🧠
                </motion.button>
              </div>
            ) : (
              <div>
                <div className="bg-kk-surface-alt rounded-xl p-4 mb-3">
                  <p className="text-sm font-semibold text-kk-text-primary">{currentFact.q}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {currentFact.opts.map((opt, i) => {
                    let cls = "bg-white border-2 border-gray-200 hover:border-blue-300";
                    if (factAnswered && i === currentFact.correct) cls = "bg-emerald-100 border-2 border-emerald-400";
                    else if (factAnswered && i !== currentFact.correct) cls = "bg-gray-100 border-2 border-gray-200 opacity-50";
                    return (
                      <motion.button key={i} whileTap={{ scale: 0.96 }} onClick={() => handleFactAnswer(i)} disabled={factAnswered}
                        className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${cls}`}>
                        {opt}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── WORD CHAIN ── */}
        {phase === "playing" && challenge.type === "word_chain" && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-kk-primary">🔗 {chainWords.length} words</span>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${chainTimeLeft > 30 ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"}`}>
                ⏱ {chainTimeLeft}s
              </span>
            </div>
            <div className="bg-kk-surface-alt rounded-xl p-4 mb-3 min-h-[80px]">
              {chainWords.length === 0 ? (
                <p className="text-sm text-kk-text-muted text-center py-3">Type any word to start the chain!</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {chainWords.map((w, i) => (
                    <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-kk-primary/10 text-kk-primary text-xs font-bold">
                      {i > 0 && <span className="text-kk-text-muted">→</span>}
                      {w}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {chainWords.length > 0 && (
              <p className="text-xs text-kk-text-muted mb-2">
                Next word must start with &quot;<b className="text-kk-primary">{chainWords[chainWords.length - 1].slice(-1)}</b>&quot;
              </p>
            )}
            <form onSubmit={handleChainSubmit} className="flex gap-2">
              <input
                value={chainInput}
                onChange={(e) => { setChainInput(e.target.value); setChainError(""); }}
                placeholder="Type a word..."
                className="flex-1 px-4 py-2.5 rounded-xl border-2 border-gray-200 focus:border-kk-primary outline-none text-sm"
                autoFocus
              />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-kk-primary text-white font-bold text-sm">Add</button>
            </form>
            {chainError && <p className="text-xs text-red-500 mt-1">{chainError}</p>}
            <button onClick={() => finishChallenge(chainWords.length, 10)}
              className="w-full mt-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold text-sm">
              ✅ Finish Chain
            </button>
          </div>
        )}

        {/* ── COMPLETE ── */}
        {phase === "complete" && (
          <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200 }} className="text-center py-6">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }} className="text-5xl mb-3">
              🏆
            </motion.div>
            <h4 className="text-xl font-black text-kk-text-primary mb-1">Challenge Complete!</h4>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.2 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold mt-2">
              ⭐ +{finalScore.current} XP
            </motion.div>
            <p className="text-xs text-kk-text-muted mt-3">New challenge unlocks tomorrow!</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
