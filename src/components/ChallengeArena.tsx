"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ═══════════════════════════════════════════════════════
   CHALLENGE ARENA — Simulated multiplayer battles
   Kids compete against "AI opponents" (simulated) in
   timed quiz battles. Builds competitive spirit safely.
   ═══════════════════════════════════════════════════════ */

interface Opponent {
  name: string;
  avatar: string;
  level: number;
  difficulty: "easy" | "medium" | "hard";
}

const OPPONENTS: Opponent[] = [
  { name: "Clever Fox", avatar: "🦊", level: 3, difficulty: "easy" },
  { name: "Smart Panda", avatar: "🐼", level: 5, difficulty: "easy" },
  { name: "Quick Bunny", avatar: "🐰", level: 7, difficulty: "medium" },
  { name: "Wise Owl", avatar: "🦉", level: 10, difficulty: "medium" },
  { name: "Mighty Bear", avatar: "🐻", level: 12, difficulty: "hard" },
  { name: "Dragon Mind", avatar: "🐲", level: 15, difficulty: "hard" },
];

const battleQuestions = [
  { q: "7 × 8 = ?", opts: ["54", "56", "58", "64"], correct: 1 },
  { q: "Capital of Japan?", opts: ["Seoul", "Beijing", "Tokyo", "Bangkok"], correct: 2 },
  { q: "Largest planet in our solar system?", opts: ["Saturn", "Jupiter", "Neptune", "Uranus"], correct: 1 },
  { q: "15 + 28 = ?", opts: ["42", "43", "44", "45"], correct: 1 },
  { q: "How many teeth does an adult have?", opts: ["28", "30", "32", "34"], correct: 2 },
  { q: "What is H₂O?", opts: ["Oxygen", "Hydrogen", "Water", "Salt"], correct: 2 },
  { q: "Which is NOT a primary color?", opts: ["Red", "Green", "Blue", "Yellow"], correct: 1 },
  { q: "144 ÷ 12 = ?", opts: ["11", "12", "13", "14"], correct: 1 },
  { q: "Who wrote Romeo and Juliet?", opts: ["Dickens", "Shakespeare", "Twain", "Austen"], correct: 1 },
  { q: "What is the speed of light?", opts: ["300 km/s", "300,000 km/s", "3,000 km/s", "30,000 km/s"], correct: 1 },
  { q: "Which organ pumps blood?", opts: ["Brain", "Lungs", "Heart", "Liver"], correct: 2 },
  { q: "What is 3² + 4²?", opts: ["24", "25", "26", "27"], correct: 1 },
  { q: "Opposite of 'ancient'?", opts: ["Old", "Modern", "Classic", "Antique"], correct: 1 },
  { q: "How many degrees in a triangle?", opts: ["90°", "180°", "270°", "360°"], correct: 1 },
  { q: "What gas do we breathe?", opts: ["CO₂", "Nitrogen", "Oxygen", "Helium"], correct: 2 },
];

interface ChallengeArenaProps {
  onXPGain: (xp: number) => void;
  childName?: string;
}

export default function ChallengeArena({ onXPGain, childName = "Champion" }: ChallengeArenaProps) {
  const [phase, setPhase] = useState<"select" | "matchmaking" | "battle" | "result">("select");
  const [opponent, setOpponent] = useState<Opponent | null>(null);
  const [questions, setQuestions] = useState<typeof battleQuestions>([]);
  const [qIdx, setQIdx] = useState(0);
  const [myScore, setMyScore] = useState(0);
  const [opScore, setOpScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(10);
  const [battleRecord, setBattleRecord] = useState(() => {
    if (typeof window === "undefined") return { wins: 0, losses: 0, draws: 0 };
    const saved = localStorage.getItem("kk_arena_record");
    return saved ? JSON.parse(saved) : { wins: 0, losses: 0, draws: 0 };
  });
  const totalQ = 5;
  const opponentRef = useRef<Opponent | null>(null);

  function startBattle(opp: Opponent) {
    setOpponent(opp);
    opponentRef.current = opp;
    setPhase("matchmaking");
    const shuffled = [...battleQuestions].sort(() => Math.random() - 0.5).slice(0, totalQ);
    setQuestions(shuffled);
    setQIdx(0);
    setMyScore(0);
    setOpScore(0);
    setAnswered(false);
    setSelected(null);

    setTimeout(() => {
      setPhase("battle");
      setTimeLeft(10);
    }, 2000);
  }

  const handleAnswer = useCallback((idx: number) => {
    if (answered || phase !== "battle") return;
    setAnswered(true);
    setSelected(idx);

    const isCorrect = idx === questions[qIdx]?.correct;
    if (isCorrect) setMyScore((s) => s + 1);

    /* Simulate opponent answer */
    const opp = opponentRef.current;
    const opChance = opp?.difficulty === "easy" ? 0.4 : opp?.difficulty === "medium" ? 0.6 : 0.8;
    const opCorrect = Math.random() < opChance;
    if (opCorrect) setOpScore((s) => s + 1);

    setTimeout(() => {
      if (qIdx + 1 >= totalQ) {
        const finalMy = myScore + (isCorrect ? 1 : 0);
        const finalOp = opScore + (opCorrect ? 1 : 0);
        const record = { ...battleRecord };
        if (finalMy > finalOp) { record.wins++; onXPGain(50 + finalMy * 10); }
        else if (finalMy === finalOp) { record.draws++; onXPGain(20 + finalMy * 5); }
        else { record.losses++; onXPGain(10 + finalMy * 5); }
        setBattleRecord(record);
        localStorage.setItem("kk_arena_record", JSON.stringify(record));
        setPhase("result");
      } else {
        setQIdx((i) => i + 1);
        setAnswered(false);
        setSelected(null);
        setTimeLeft(10);
      }
    }, 1200);
  }, [answered, phase, questions, qIdx, myScore, opScore, battleRecord, onXPGain]);

  /* Timer */
  useEffect(() => {
    if (phase !== "battle" || answered) return;
    if (timeLeft <= 0) {
      const t = setTimeout(() => handleAnswer(-1), 0);
      return () => clearTimeout(t);
    }
    const t = setInterval(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [phase, timeLeft, answered, handleAnswer]);

  const q = questions[qIdx];

  return (
    <div className="space-y-5">
      {/* ── SELECT OPPONENT ── */}
      {phase === "select" && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-kk-text-primary flex items-center gap-2">⚔️ Challenge Arena</h3>
              <p className="text-sm text-kk-text-muted">Pick an opponent and battle with brain power!</p>
            </div>
            <div className="flex gap-3 text-xs font-bold">
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700">🏆 {battleRecord.wins}W</span>
              <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">{battleRecord.draws}D</span>
              <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-600">{battleRecord.losses}L</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {OPPONENTS.map((opp, i) => (
              <motion.button
                key={opp.name}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.03, y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => startBattle(opp)}
                className="bg-white rounded-2xl p-4 border-2 border-gray-200 hover:border-kk-primary hover:shadow-lg transition-all text-center"
              >
                <motion.span
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                  className="text-4xl block mb-2"
                >
                  {opp.avatar}
                </motion.span>
                <p className="font-bold text-sm text-kk-text-primary">{opp.name}</p>
                <p className="text-[10px] text-kk-text-muted">Level {opp.level}</p>
                <span className={`inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  opp.difficulty === "easy" ? "bg-emerald-100 text-emerald-700" :
                  opp.difficulty === "medium" ? "bg-amber-100 text-amber-700" :
                  "bg-rose-100 text-rose-700"
                }`}>
                  {opp.difficulty}
                </span>
              </motion.button>
            ))}
          </div>
        </>
      )}

      {/* ── MATCHMAKING ── */}
      {phase === "matchmaking" && opponent && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <div className="flex items-center justify-center gap-8 mb-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-kk-primary to-kk-secondary flex items-center justify-center text-3xl shadow-lg mx-auto mb-2">
                🧒
              </div>
              <p className="font-bold text-sm">{childName}</p>
            </div>
            <motion.span
              animate={{ scale: [1, 1.3, 1], rotate: [0, 180, 360] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="text-3xl"
            >
              ⚔️
            </motion.span>
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-3xl shadow-lg mx-auto mb-2">
                {opponent.avatar}
              </div>
              <p className="font-bold text-sm">{opponent.name}</p>
            </div>
          </div>
          <motion.p
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-sm text-kk-text-muted font-medium"
          >
            Finding opponent...
          </motion.p>
        </motion.div>
      )}

      {/* ── BATTLE ── */}
      {phase === "battle" && q && opponent && (
        <div>
          {/* Scoreboard */}
          <div className="flex items-center justify-between mb-4 p-3 bg-white rounded-xl border border-gray-200">
            <div className="flex items-center gap-2">
              <span className="text-lg">🧒</span>
              <span className="font-bold text-sm text-kk-primary">{myScore}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${timeLeft > 5 ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700 animate-pulse"}`}>
                ⏱ {timeLeft}s
              </span>
              <span className="text-xs text-kk-text-muted">{qIdx + 1}/{totalQ}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-amber-600">{opScore}</span>
              <span className="text-lg">{opponent.avatar}</span>
            </div>
          </div>

          {/* Progress */}
          <div className="flex gap-1 mb-4">
            {Array.from({ length: totalQ }).map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full ${i < qIdx ? "bg-kk-primary" : i === qIdx ? "bg-kk-warning" : "bg-gray-200"}`} />
            ))}
          </div>

          {/* Question */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-5 mb-4 text-center">
            <p className="text-lg font-bold text-kk-text-primary">{q.q}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {q.opts.map((opt, i) => {
              let cls = "bg-white border-2 border-gray-200 hover:border-indigo-400 hover:shadow-md";
              if (answered && i === q.correct) cls = "bg-emerald-100 border-2 border-emerald-400 text-emerald-800";
              else if (answered && i === selected) cls = "bg-red-100 border-2 border-red-400 text-red-700";
              return (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAnswer(i)}
                  disabled={answered}
                  className={`py-3.5 px-3 rounded-xl text-sm font-semibold transition-all ${cls}`}
                >
                  {opt}
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── RESULT ── */}
      <AnimatePresence>
        {phase === "result" && opponent && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="text-6xl mb-4"
            >
              {myScore > opScore ? "🏆" : myScore === opScore ? "🤝" : "💪"}
            </motion.div>
            <h3 className="text-2xl font-black text-kk-text-primary mb-1">
              {myScore > opScore ? "Victory!" : myScore === opScore ? "Draw!" : "Good Fight!"}
            </h3>
            <div className="flex items-center justify-center gap-6 mt-3 mb-4">
              <div className="text-center">
                <p className="text-sm text-kk-text-muted">You</p>
                <p className="text-3xl font-black text-kk-primary">{myScore}</p>
              </div>
              <span className="text-kk-text-muted text-xl">vs</span>
              <div className="text-center">
                <p className="text-sm text-kk-text-muted">{opponent.avatar} {opponent.name}</p>
                <p className="text-3xl font-black text-amber-600">{opScore}</p>
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-r from-kk-primary to-kk-secondary text-white font-bold text-sm"
            >
              ⭐ +{myScore > opScore ? 50 + myScore * 10 : myScore === opScore ? 20 + myScore * 5 : 10 + myScore * 5} XP
            </motion.div>
            <div className="mt-5">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setPhase("select")}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-sm shadow-md"
              >
                ⚔️ Battle Again
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
