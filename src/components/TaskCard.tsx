"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Task } from "@/types";
import { submitTaskResult } from "@/services/api";
import { useBuddy } from "@/context/BuddyContext";

/* ─── props ─── */
interface TaskCardProps {
  task: Task;
  childId: string;
  onComplete?: (result: { score: number; xpEarned: number }) => void;
}

/* ─── constants & helpers ─── */
const diffLabel = ["", "Easy", "Medium", "Hard", "Expert"];
const diffGradient = [
  "",
  "from-emerald-400 to-green-500",
  "from-amber-400 to-yellow-500",
  "from-rose-400 to-red-500",
  "from-purple-500 to-indigo-600",
];
const diffBg = [
  "",
  "bg-emerald-50 text-emerald-700 border-emerald-200",
  "bg-amber-50 text-amber-700 border-amber-200",
  "bg-rose-50 text-rose-700 border-rose-200",
  "bg-purple-50 text-purple-700 border-purple-200",
];

const skillTheme: Record<
  string,
  { gradient: string; bg: string; ring: string; accent: string; lightBg: string; emoji: string }
> = {
  logic: {
    gradient: "from-blue-500 to-indigo-600",
    bg: "bg-blue-50",
    ring: "ring-blue-300",
    accent: "text-blue-600",
    lightBg: "bg-gradient-to-br from-blue-50 to-indigo-50",
    emoji: "🧩",
  },
  math: {
    gradient: "from-pink-500 to-rose-600",
    bg: "bg-pink-50",
    ring: "ring-pink-300",
    accent: "text-pink-600",
    lightBg: "bg-gradient-to-br from-pink-50 to-rose-50",
    emoji: "🔢",
  },
  creative: {
    gradient: "from-violet-500 to-purple-600",
    bg: "bg-violet-50",
    ring: "ring-violet-300",
    accent: "text-violet-600",
    lightBg: "bg-gradient-to-br from-violet-50 to-purple-50",
    emoji: "🎨",
  },
  language: {
    gradient: "from-amber-500 to-orange-600",
    bg: "bg-amber-50",
    ring: "ring-amber-300",
    accent: "text-amber-600",
    lightBg: "bg-gradient-to-br from-amber-50 to-orange-50",
    emoji: "📝",
  },
  memory: {
    gradient: "from-teal-500 to-cyan-600",
    bg: "bg-teal-50",
    ring: "ring-teal-300",
    accent: "text-teal-600",
    lightBg: "bg-gradient-to-br from-teal-50 to-cyan-50",
    emoji: "🧠",
  },
};

const taskTypeLabels: Record<string, { label: string; emoji: string }> = {
  mcq: { label: "Quiz", emoji: "❓" },
  tap_select: { label: "Tap & Pick", emoji: "👆" },
  drag_drop: { label: "Sort & Order", emoji: "🔀" },
  memory_sequence: { label: "Memory", emoji: "🧠" },
  creative_prompt: { label: "Create", emoji: "✨" },
  short_text: { label: "Write", emoji: "✏️" },
  timed: { label: "Speed Run", emoji: "⚡" },
};

/* ─── MCQ Generator ─── */
function generateMCQ(task: Task) {
  const sets: Record<string, { question: string; options: string[]; correct: number }[]> = {
    logic: [
      { question: "What comes next: 🔴🔵🔴🔵🔴 __?", options: ["🔵", "🔴", "🟢", "🟡"], correct: 0 },
      { question: "Which shape is different? △ △ △ ○ △", options: ["Triangle", "Circle", "Square", "Star"], correct: 1 },
      { question: "If A > B and B > C, then A __ C", options: ["> (greater)", "< (smaller)", "= (equal)", "None"], correct: 0 },
      { question: "Complete: 1, 4, 9, 16, __?", options: ["20", "25", "21", "36"], correct: 1 },
    ],
    math: [
      { question: "What is 7 + 5?", options: ["11", "12", "13", "10"], correct: 1 },
      { question: "How many sides does a hexagon have?", options: ["5", "6", "7", "8"], correct: 1 },
      { question: "What is 15 - 8?", options: ["6", "8", "7", "5"], correct: 2 },
      { question: "What is 6 × 4?", options: ["20", "18", "24", "28"], correct: 2 },
    ],
    language: [
      { question: "Which word rhymes with 'cat'?", options: ["Dog", "Hat", "Cup", "Big"], correct: 1 },
      { question: "Fill in: The sun __ bright.", options: ["are", "is", "am", "be"], correct: 1 },
      { question: "Which is a verb?", options: ["table", "run", "blue", "big"], correct: 1 },
      { question: "Choose the synonym of 'fast':", options: ["Slow", "Quick", "Tall", "Bright"], correct: 1 },
    ],
    memory: [
      { question: "Remember this order: 🍎🍌🍇. What was second?", options: ["🍎", "🍌", "🍇", "🍊"], correct: 1 },
      { question: "I showed: 3, 7, 2, 9. What was third?", options: ["3", "7", "2", "9"], correct: 2 },
      { question: "Remember: Red, Blue, Green. What was first?", options: ["Blue", "Green", "Red", "Yellow"], correct: 2 },
    ],
    creative: [
      { question: "What color do you get mixing blue + yellow?", options: ["Red", "Green", "Purple", "Orange"], correct: 1 },
      { question: "Which tool is used for painting?", options: ["Hammer", "Brush", "Scissors", "Ruler"], correct: 1 },
      { question: "What shape is a stop sign?", options: ["Circle", "Square", "Octagon", "Triangle"], correct: 2 },
    ],
  };

  const pool = sets[task.skill_category] || sets.logic;
  const idx = (task.id ?? "").split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % pool.length;
  return pool[idx];
}

/* ─── Drag-drop Generator ─── */
function generateDragDrop(task: Task) {
  const sets: Record<string, { instruction: string; items: string[]; correctOrder: number[] }[]> = {
    logic: [
      { instruction: "Sort smallest → largest", items: ["5", "2", "8", "1"], correctOrder: [3, 1, 0, 2] },
      { instruction: "Which comes first in the alphabet?", items: ["D", "A", "C", "B"], correctOrder: [1, 3, 2, 0] },
    ],
    math: [
      { instruction: "Arrange: 3 + 4 = ?", items: ["3", "+", "4", "=", "7"], correctOrder: [0, 1, 2, 3, 4] },
    ],
    language: [
      { instruction: "Build the sentence correctly", items: ["cat", "The", "sat", "down"], correctOrder: [1, 0, 2, 3] },
    ],
    memory: [
      { instruction: "Recreate the order: 🔴🔵🟢🟡", items: ["🟡", "🔵", "🔴", "🟢"], correctOrder: [2, 1, 3, 0] },
    ],
    creative: [
      { instruction: "Rainbow order: Red → Violet", items: ["Green", "Red", "Blue", "Yellow"], correctOrder: [1, 3, 0, 2] },
    ],
  };
  const pool = sets[task.skill_category] || sets.logic;
  const idx = (task.id ?? "").split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % pool.length;
  return pool[idx];
}

/* ─── Memory Sequence Generator ─── */
function generateMemorySequence(task: Task) {
  const sequences: string[][] = [
    ["🔴", "🔵", "🟢", "🟡"],
    ["🌟", "🌙", "☀️", "⭐"],
    ["🐶", "🐱", "🐰", "🐸"],
    ["🍎", "🍊", "🍋", "🍇"],
  ];
  const idx = (task.id ?? "").split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % sequences.length;
  return sequences[idx];
}

/* ─── Confetti Particle ─── */
function ConfettiParticle({ delay, color }: { delay: number; color: string }) {
  const [randomX] = useState(() => (Math.random() - 0.5) * 200);
  const [randomR] = useState(() => Math.random() * 360);
  return (
    <motion.div
      initial={{ y: 0, x: 0, opacity: 1, rotate: 0, scale: 1 }}
      animate={{
        y: [0, -80, 120],
        x: [0, randomX],
        opacity: [1, 1, 0],
        rotate: [0, randomR],
        scale: [1, 1.2, 0.5],
      }}
      transition={{ duration: 1.5, delay, ease: "easeOut" }}
      className="absolute top-1/2 left-1/2 w-2.5 h-2.5 rounded-sm"
      style={{ backgroundColor: color }}
    />
  );
}

const confettiColors = ["#FF6F91", "#6EC6FF", "#8EE3AF", "#C8B6FF", "#FFD166", "#FF6B6B", "#F472B6", "#34D399"];

/* ================================================================
   MAIN COMPONENT
   ================================================================ */
export default function TaskCard({ task, childId, onComplete }: TaskCardProps) {
  const { onTaskStart, onTaskCorrect, onTaskWrong, onTaskComplete, onTaskTimeout, getHint } = useBuddy();
  const theme = skillTheme[task.skill_category] || skillTheme.logic;
  const typeInfo = taskTypeLabels[task.type] || { label: task.type, emoji: "📋" };

  /* ── core state ── */
  const [status, setStatus] = useState<"idle" | "working" | "done">("idle");
  const [score, setScore] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [timeLeft, setTimeLeft] = useState(task.time_limit);
  const [showConfetti, setShowConfetti] = useState(false);

  /* ── MCQ state ── */
  const [mcq] = useState(() => generateMCQ(task));
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  /* ── Drag-drop state ── */
  const [dragDrop] = useState(() => generateDragDrop(task));
  const [arrangement, setArrangement] = useState<number[]>([]);

  /* ── Memory sequence state ── */
  const [memSeq] = useState(() => generateMemorySequence(task));
  const [memPhase, setMemPhase] = useState<"showing" | "input" | "result">("showing");
  const [memShowIdx, setMemShowIdx] = useState(0);
  const [memUserSeq, setMemUserSeq] = useState<string[]>([]);

  /* ── Creative / Short text state ── */
  const [textInput, setTextInput] = useState("");
  const [wordCount, setWordCount] = useState(0);

  /* ── Submit handler ── */
  const handleSubmit = useCallback(async () => {
    if (status !== "working") return;
    const timeTaken = Math.round((Date.now() - startTime) / 1000);

    let isCorrect = false;
    if (task.type === "mcq" || task.type === "tap_select") {
      isCorrect = selectedOption === mcq.correct;
    } else if (task.type === "drag_drop") {
      isCorrect =
        arrangement.length === dragDrop.correctOrder.length &&
        arrangement.every((v, i) => v === dragDrop.correctOrder[i]);
    } else if (task.type === "memory_sequence") {
      isCorrect = memUserSeq.join(",") === memSeq.join(",");
    } else if (task.type === "creative_prompt" || task.type === "short_text") {
      isCorrect = wordCount >= 5;
    } else {
      isCorrect = true;
    }

    try {
      const result = await submitTaskResult({
        childId,
        taskId: task.id,
        answer: { selectedOption, correct: isCorrect, arrangement, text: textInput, memUserSeq },
        time_taken: timeTaken,
      });
      const finalScore = isCorrect ? Math.max(result.score, 80) : Math.min(result.score, 40);
      const xpEarned = Math.round(task.XP_value * (finalScore / 100));
      setScore(finalScore);
      setStatus("done");
      if (isCorrect) { onTaskCorrect(); setShowConfetti(true); }
      else onTaskWrong();
      onTaskComplete(xpEarned);
      onComplete?.({ score: finalScore, xpEarned });
    } catch {
      setStatus("idle");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, startTime, selectedOption, arrangement, task, childId, mcq, dragDrop, memUserSeq, memSeq, textInput, wordCount, onComplete]);

  /* ── Timer ── */
  useEffect(() => {
    if (status !== "working") return;
    if (timeLeft <= 0) {
      onTaskTimeout();
      setTimeout(handleSubmit, 0);
      return;
    }
    const interval = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, timeLeft, handleSubmit]);

  /* ── Memory sequence show phase ── */
  useEffect(() => {
    if (status !== "working" || task.type !== "memory_sequence" || memPhase !== "showing") return;
    if (memShowIdx >= memSeq.length) {
      const t = setTimeout(() => setMemPhase("input"), 600);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setMemShowIdx((i) => i + 1), 900);
    return () => clearTimeout(t);
  }, [status, task.type, memPhase, memShowIdx, memSeq.length]);

  /* ── Word count tracker ── */
  useEffect(() => {
    setWordCount(textInput.trim().split(/\s+/).filter(Boolean).length);
  }, [textInput]);

  /* ── Handlers ── */
  function handleStart() {
    setStatus("working");
    setStartTime(Date.now());
    setTimeLeft(task.time_limit);
    setSelectedOption(null);
    setAnswered(false);
    setArrangement([]);
    setMemPhase("showing");
    setMemShowIdx(0);
    setMemUserSeq([]);
    setTextInput("");
    setShowConfetti(false);
    onTaskStart();
  }

  function handleMCQSelect(idx: number) {
    if (answered) return;
    setSelectedOption(idx);
    setAnswered(true);
    setTimeout(() => handleSubmit(), 900);
  }

  function handleDragItem(idx: number) {
    if (arrangement.includes(idx)) setArrangement(arrangement.filter((i) => i !== idx));
    else setArrangement([...arrangement, idx]);
  }

  function handleMemTap(emoji: string) {
    if (memUserSeq.length >= memSeq.length) return;
    const next = [...memUserSeq, emoji];
    setMemUserSeq(next);
    if (next.length === memSeq.length) {
      setTimeout(() => handleSubmit(), 600);
    }
  }

  /* ── Timer percentage & color ── */
  const timerPct = (timeLeft / task.time_limit) * 100;
  const timerColor = timerPct > 50 ? "from-emerald-400 to-green-500" : timerPct > 20 ? "from-amber-400 to-yellow-500" : "from-red-400 to-rose-500";

  /* ================================================================
     RENDER
     ================================================================ */
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative group"
    >
      {/* Outer glow on hover */}
      <div className={`absolute -inset-0.5 bg-gradient-to-r ${theme.gradient} rounded-[22px] lg:rounded-[26px] opacity-0 group-hover:opacity-20 blur-sm transition-opacity duration-300`} />

      <div className={`relative rounded-2xl lg:rounded-3xl bg-white overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 ${status === "working" ? `ring-2 ${theme.ring}` : ""}`}>

        {/* ─── Top accent bar ─── */}
        <div className={`h-1.5 bg-gradient-to-r ${theme.gradient}`} />

        {/* ─── Card content ─── */}
        <div className="p-5 lg:p-6">

          {/* ── Header row ── */}
          <div className="flex items-start gap-3 mb-4">
            {/* Icon container with gradient */}
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className={`w-14 h-14 lg:w-16 lg:h-16 rounded-2xl bg-gradient-to-br ${theme.gradient} flex items-center justify-center flex-shrink-0 shadow-lg`}
            >
              <span className="text-2xl lg:text-3xl filter drop-shadow-sm">{task.icon}</span>
            </motion.div>

            <div className="flex-1 min-w-0">
              <h3 className="text-base lg:text-lg font-bold text-kk-text-primary leading-snug">
                {task.title}
              </h3>
              <p className="text-sm text-kk-text-secondary mt-0.5 line-clamp-2 leading-relaxed">
                {task.description}
              </p>
            </div>

            {/* XP badge */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full bg-gradient-to-r ${theme.gradient} text-white text-xs font-bold shadow-md`}
            >
              +{task.XP_value} XP
            </motion.div>
          </div>

          {/* ── Meta pills ── */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full border ${diffBg[task.difficulty] || diffBg[1]}`}>
              <span className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${diffGradient[task.difficulty] || diffGradient[1]}`} />
              {diffLabel[task.difficulty] || "Easy"}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-slate-50 text-slate-600 border border-slate-200">
              {typeInfo.emoji} {typeInfo.label}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full bg-slate-50 text-slate-600 border border-slate-200">
              ⏱ {task.time_limit}s
            </span>
            {task.AI_generated_flag && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full bg-violet-50 text-violet-600 border border-violet-200">
                ✨ AI Powered
              </span>
            )}
          </div>

          {/* ════════════════════════════════════════
              IDLE STATE
             ════════════════════════════════════════ */}
          {status === "idle" && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleStart}
              className={`w-full py-3.5 rounded-xl bg-gradient-to-r ${theme.gradient} text-white font-bold text-base shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 min-h-[52px]`}
            >
              <motion.span
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ▶️
              </motion.span>
              Start Challenge
            </motion.button>
          )}

          {/* ════════════════════════════════════════
              WORKING STATE
             ════════════════════════════════════════ */}
          {status === "working" && (
            <div className="space-y-4">
              {/* Timer + Buddy hint row */}
              <div className="flex items-center gap-3">
                {/* Timer ring */}
                <div className="relative flex-shrink-0">
                  <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="20" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                    <motion.circle
                      cx="24" cy="24" r="20" fill="none"
                      strokeWidth="3" strokeLinecap="round"
                      className={timerPct > 20 ? "stroke-kk-primary" : "stroke-kk-danger"}
                      strokeDasharray={125.6}
                      animate={{ strokeDashoffset: 125.6 * (1 - timerPct / 100) }}
                      transition={{ duration: 1 }}
                    />
                  </svg>
                  <span className={`absolute inset-0 flex items-center justify-center text-xs font-bold ${timerPct > 20 ? "text-kk-text-primary" : "text-kk-danger"}`}>
                    {timeLeft}
                  </span>
                </div>

                {/* Timer bar */}
                <div className="flex-1">
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      className={`h-full rounded-full bg-gradient-to-r ${timerColor}`}
                      initial={{ width: "100%" }}
                      animate={{ width: `${timerPct}%` }}
                      transition={{ duration: 1, ease: "linear" }}
                    />
                  </div>
                  <p className="text-[11px] text-kk-text-muted mt-1">
                    {timerPct > 50 ? "Take your time! 😊" : timerPct > 20 ? "Keep going! ⏰" : "Hurry up! 🏃"}
                  </p>
                </div>

                {/* Buddy hint */}
                <motion.button
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={getHint}
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-lg hover:bg-violet-200 transition-colors shadow-sm"
                  title="Ask Buddy for a hint"
                >
                  🐾
                </motion.button>
              </div>

              {/* ── MCQ / tap_select ── */}
              {(task.type === "mcq" || task.type === "tap_select") && (
                <div className={`p-5 ${theme.lightBg} rounded-2xl border border-white/60`}>
                  <p className={`text-sm font-semibold ${theme.accent} mb-1`}>{theme.emoji} Question</p>
                  <p className="text-base font-medium text-kk-text-primary mb-4 leading-relaxed">
                    {mcq.question}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {mcq.options.map((opt, i) => {
                      const letter = String.fromCharCode(65 + i);
                      let optClass = "bg-white border-2 border-gray-100 hover:border-blue-300 hover:bg-blue-50/50";
                      if (answered && i === mcq.correct) optClass = "bg-emerald-100 border-2 border-emerald-400 text-emerald-800 ring-2 ring-emerald-300";
                      else if (answered && i === selectedOption && i !== mcq.correct) optClass = "bg-red-100 border-2 border-red-400 text-red-700";
                      else if (selectedOption === i) optClass = "bg-blue-100 border-2 border-blue-400 text-blue-700";

                      return (
                        <motion.button
                          key={i}
                          whileHover={!answered ? { scale: 1.03 } : {}}
                          whileTap={!answered ? { scale: 0.97 } : {}}
                          onClick={() => handleMCQSelect(i)}
                          disabled={answered}
                          className={`relative py-3.5 px-4 rounded-xl text-sm font-medium transition-all min-h-[52px] flex items-center gap-2.5 ${optClass}`}
                        >
                          <span className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {letter}
                          </span>
                          <span className="text-left">{opt}</span>
                          {answered && i === mcq.correct && (
                            <motion.span
                              initial={{ scale: 0 }} animate={{ scale: 1 }}
                              className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs"
                            >✓</motion.span>
                          )}
                          {answered && i === selectedOption && i !== mcq.correct && (
                            <motion.span
                              initial={{ scale: 0 }} animate={{ scale: 1 }}
                              className="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs"
                            >✕</motion.span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ── Drag-Drop ── */}
              {task.type === "drag_drop" && (
                <div className={`p-5 ${theme.lightBg} rounded-2xl border border-white/60`}>
                  <p className={`text-sm font-semibold ${theme.accent} mb-1`}>🔀 Sort & Order</p>
                  <p className="text-base font-medium text-kk-text-primary mb-4">{dragDrop.instruction}</p>

                  {/* Drop zone */}
                  <div className="min-h-[56px] p-3 bg-white/80 rounded-xl border-2 border-dashed border-gray-200 mb-3 flex flex-wrap gap-2 items-center">
                    {arrangement.length === 0 && (
                      <span className="text-xs text-kk-text-muted italic">👇 Tap items below in the correct order</span>
                    )}
                    <AnimatePresence>
                      {arrangement.map((idx, pos) => (
                        <motion.button
                          key={`placed-${idx}`}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDragItem(idx)}
                          className={`px-4 py-2.5 bg-gradient-to-r ${theme.gradient} text-white rounded-xl text-sm font-bold shadow-md flex items-center gap-1.5`}
                        >
                          <span className="w-5 h-5 bg-white/30 rounded-md flex items-center justify-center text-[10px]">{pos + 1}</span>
                          {dragDrop.items[idx]}
                        </motion.button>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Available items */}
                  <div className="flex flex-wrap gap-2">
                    {dragDrop.items.map((item, idx) => (
                      <motion.button
                        key={idx}
                        whileHover={!arrangement.includes(idx) ? { scale: 1.06 } : {}}
                        whileTap={!arrangement.includes(idx) ? { scale: 0.94 } : {}}
                        onClick={() => handleDragItem(idx)}
                        disabled={arrangement.includes(idx)}
                        className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all min-h-[44px] ${
                          arrangement.includes(idx)
                            ? "bg-gray-100 text-gray-300 cursor-not-allowed"
                            : "bg-white border-2 border-gray-200 hover:border-blue-300 hover:shadow-md text-kk-text-primary"
                        }`}
                      >
                        {item}
                      </motion.button>
                    ))}
                  </div>

                  {arrangement.length === dragDrop.items.length && (
                    <motion.button
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSubmit}
                      className="w-full mt-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold text-sm shadow-md hover:shadow-lg"
                    >
                      ✅ Check My Answer
                    </motion.button>
                  )}
                </div>
              )}

              {/* ── Memory Sequence ── */}
              {task.type === "memory_sequence" && (
                <div className={`p-5 ${theme.lightBg} rounded-2xl border border-white/60`}>
                  <p className={`text-sm font-semibold ${theme.accent} mb-1`}>🧠 Memory Challenge</p>

                  {memPhase === "showing" && (
                    <div className="text-center py-6">
                      <p className="text-sm text-kk-text-secondary mb-4 font-medium">Watch carefully & remember!</p>
                      <div className="flex justify-center gap-3">
                        {memSeq.map((emoji, i) => (
                          <motion.div
                            key={i}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={i <= memShowIdx - 1 ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0.2 }}
                            transition={{ duration: 0.4 }}
                            className="w-14 h-14 rounded-2xl bg-white shadow-lg flex items-center justify-center text-2xl border-2 border-gray-100"
                          >
                            {i <= memShowIdx - 1 ? emoji : "?"}
                          </motion.div>
                        ))}
                      </div>
                      <motion.div
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="mt-4 text-xs text-kk-text-muted"
                      >
                        Showing {Math.min(memShowIdx, memSeq.length)} of {memSeq.length}...
                      </motion.div>
                    </div>
                  )}

                  {memPhase === "input" && (
                    <div className="text-center py-4">
                      <p className="text-sm text-kk-text-secondary mb-3 font-medium">Now tap them in the same order!</p>
                      {/* User sequence slots */}
                      <div className="flex justify-center gap-2 mb-4 min-h-[52px]">
                        {memSeq.map((_, i) => (
                          <div key={i} className={`w-12 h-12 rounded-xl border-2 border-dashed flex items-center justify-center text-xl ${memUserSeq[i] ? "border-emerald-400 bg-emerald-50" : "border-gray-200 bg-gray-50"}`}>
                            {memUserSeq[i] || <span className="text-gray-300 text-sm">{i + 1}</span>}
                          </div>
                        ))}
                      </div>
                      {/* Options */}
                      <div className="flex justify-center gap-3 flex-wrap">
                        {["🔴", "🔵", "🟢", "🟡", "🌟", "🌙", "☀️", "⭐", "🐶", "🐱", "🐰", "🐸", "🍎", "🍊", "🍋", "🍇"]
                          .filter((e) => memSeq.includes(e))
                          .map((emoji) => (
                            <motion.button
                              key={emoji}
                              whileHover={{ scale: 1.12 }}
                              whileTap={{ scale: 0.88 }}
                              onClick={() => handleMemTap(emoji)}
                              className="w-14 h-14 rounded-2xl bg-white border-2 border-gray-200 hover:border-blue-300 hover:shadow-md flex items-center justify-center text-2xl transition-all"
                            >
                              {emoji}
                            </motion.button>
                          ))}
                      </div>
                      {memUserSeq.length > 0 && (
                        <button
                          onClick={() => setMemUserSeq([])}
                          className="mt-3 text-xs text-kk-text-muted underline hover:text-kk-danger"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ── Creative Prompt / Short Text ── */}
              {(task.type === "creative_prompt" || task.type === "short_text") && (
                <div className={`p-5 ${theme.lightBg} rounded-2xl border border-white/60`}>
                  <p className={`text-sm font-semibold ${theme.accent} mb-1`}>
                    {task.type === "creative_prompt" ? "✨ Creative Zone" : "✏️ Write It Out"}
                  </p>
                  <p className="text-sm text-kk-text-secondary mb-3">
                    {task.type === "creative_prompt"
                      ? "Let your imagination run wild! Write anything you like."
                      : "Type your answer below."}
                  </p>
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    rows={4}
                    placeholder={task.type === "creative_prompt" ? "Once upon a time..." : "Type your answer here..."}
                    className="w-full p-4 rounded-xl border-2 border-gray-200 focus:border-blue-300 focus:ring-2 focus:ring-blue-100 transition-all text-sm resize-none bg-white outline-none"
                  />
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-xs font-medium ${wordCount >= 5 ? "text-emerald-600" : "text-kk-text-muted"}`}>
                      {wordCount} word{wordCount !== 1 ? "s" : ""} {wordCount >= 5 ? "✓" : "(min 5)"}
                    </span>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleSubmit}
                      disabled={wordCount < 3}
                      className={`px-6 py-2.5 rounded-xl text-sm font-bold shadow-md transition-all ${
                        wordCount >= 3
                          ? `bg-gradient-to-r ${theme.gradient} text-white hover:shadow-lg`
                          : "bg-gray-200 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      Submit ✨
                    </motion.button>
                  </div>
                </div>
              )}

              {/* ── Timed / Generic ── */}
              {!["mcq", "tap_select", "drag_drop", "memory_sequence", "creative_prompt", "short_text"].includes(task.type) && (
                <div className={`p-5 ${theme.lightBg} rounded-2xl border border-white/60 text-center`}>
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-5xl mb-3"
                  >
                    ⚡
                  </motion.div>
                  <p className="text-sm text-kk-text-secondary mb-4 font-medium">
                    Speed challenge in progress — tap when done!
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleSubmit}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold text-base shadow-md hover:shadow-lg"
                  >
                    ✅ Done!
                  </motion.button>
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════════════════
              DONE STATE
             ════════════════════════════════════════ */}
          {status === "done" && (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              className="relative overflow-hidden"
            >
              {/* Confetti */}
              {showConfetti && (
                <div className="absolute inset-0 pointer-events-none">
                  {confettiColors.map((c, i) => (
                    <ConfettiParticle key={i} delay={i * 0.08} color={c} />
                  ))}
                  {confettiColors.map((c, i) => (
                    <ConfettiParticle key={`b-${i}`} delay={0.3 + i * 0.06} color={c} />
                  ))}
                </div>
              )}

              <div className={`p-6 lg:p-8 rounded-2xl text-center ${score >= 70 ? "bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50" : "bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50"}`}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300, delay: 0.15 }}
                  className="text-5xl lg:text-6xl mb-3"
                >
                  {score >= 90 ? "🏆" : score >= 70 ? "🎉" : score >= 50 ? "👍" : "💪"}
                </motion.div>

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.25 }}
                >
                  <p className={`text-4xl lg:text-5xl font-black ${score >= 70 ? "text-emerald-600" : "text-amber-600"}`}>
                    {score}%
                  </p>
                  <p className={`text-sm font-semibold mt-1 ${score >= 70 ? "text-emerald-500" : "text-amber-500"}`}>
                    {score >= 90 ? "Perfect! Amazing work!" : score >= 70 ? "Great job!" : score >= 50 ? "Good effort!" : "Keep practicing!"}
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className={`mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm shadow-md ${score >= 70 ? `bg-gradient-to-r ${theme.gradient} text-white` : "bg-amber-400 text-white"}`}
                >
                  <span className="text-base">⭐</span>
                  +{Math.round(task.XP_value * (score / 100))} XP earned
                </motion.div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
