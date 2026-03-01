"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Task } from "@/types";
import { getAssignedTasks } from "@/services/api";
import TaskCard from "./TaskCard";

/* ─── Filter definitions ─── */
type SkillFilter = "all" | "logic" | "math" | "creative" | "language" | "memory";

const filters: { id: SkillFilter; label: string; emoji: string; color: string; activeBg: string }[] = [
  { id: "all", label: "All", emoji: "🌟", color: "text-kk-text-secondary", activeBg: "bg-gradient-to-r from-kk-primary to-kk-secondary text-white" },
  { id: "logic", label: "Logic", emoji: "🧩", color: "text-blue-600", activeBg: "bg-gradient-to-r from-blue-500 to-indigo-600 text-white" },
  { id: "math", label: "Math", emoji: "🔢", color: "text-pink-600", activeBg: "bg-gradient-to-r from-pink-500 to-rose-600 text-white" },
  { id: "creative", label: "Creative", emoji: "🎨", color: "text-violet-600", activeBg: "bg-gradient-to-r from-violet-500 to-purple-600 text-white" },
  { id: "language", label: "Language", emoji: "📝", color: "text-amber-600", activeBg: "bg-gradient-to-r from-amber-500 to-orange-600 text-white" },
  { id: "memory", label: "Memory", emoji: "🧠", color: "text-teal-600", activeBg: "bg-gradient-to-r from-teal-500 to-cyan-600 text-white" },
];

interface TaskListProps {
  childId: string;
  onXPGain?: (xp: number) => void;
}

export default function TaskList({ childId, onXPGain }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<SkillFilter>("all");
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    getAssignedTasks(childId)
      .then(setTasks)
      .finally(() => setLoading(false));
  }, [childId]);

  const filtered = activeFilter === "all" ? tasks : tasks.filter((t) => t.skill_category === activeFilter);
  const doneCount = completedIds.size;

  function handleComplete(taskId: string, result: { score: number; xpEarned: number }) {
    setCompletedIds((prev) => new Set(prev).add(taskId));
    onXPGain?.(result.xpEarned);
  }

  /* ── Skill breakdown ── */
  const skillCounts = tasks.reduce((acc, t) => {
    acc[t.skill_category] = (acc[t.skill_category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="space-y-4">
        {/* Filter skeleton */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-9 w-24 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
          ))}
        </div>
        {/* Card skeletons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-2xl lg:rounded-3xl overflow-hidden bg-white shadow-sm">
              <div className="h-1.5 bg-gray-100" />
              <div className="p-5 lg:p-6 space-y-4">
                <div className="flex gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gray-100 animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-gray-100 animate-pulse" />
                    <div className="h-3 w-1/2 rounded bg-gray-100 animate-pulse" />
                  </div>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3].map((j) => (
                    <div key={j} className="h-6 w-16 rounded-full bg-gray-100 animate-pulse" />
                  ))}
                </div>
                <div className="h-12 rounded-xl bg-gray-100 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ── Empty state ── */
  if (!tasks.length) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-16 lg:py-24"
      >
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-7xl lg:text-8xl mb-4"
        >
          🎉
        </motion.div>
        <p className="text-xl lg:text-2xl font-bold text-kk-text-primary mb-2">
          All done for today!
        </p>
        <p className="text-sm text-kk-text-muted max-w-xs mx-auto">
          Amazing work! Come back tomorrow for new challenges and more XP.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-kk-success/10 text-kk-success text-sm font-semibold">
          <span>✅</span> {doneCount} task{doneCount !== 1 ? "s" : ""} completed today
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-5">
      {/* ── Filter tabs ── */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
        {filters.map((f) => {
          const count = f.id === "all" ? tasks.length : (skillCounts[f.id] || 0);
          if (f.id !== "all" && count === 0) return null;
          const isActive = activeFilter === f.id;

          return (
            <motion.button
              key={f.id}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveFilter(f.id)}
              className={`flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-sm ${
                isActive
                  ? `${f.activeBg} shadow-md`
                  : "bg-white border border-gray-200 text-kk-text-secondary hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <span className="text-sm">{f.emoji}</span>
              {f.label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? "bg-white/25" : "bg-gray-100"}`}>
                {count}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* ── Progress bar ── */}
      {tasks.length > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/60 border border-gray-100">
          <div className="flex-1">
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-kk-primary to-kk-secondary"
                animate={{ width: `${(doneCount / tasks.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <span className="text-xs font-semibold text-kk-text-muted">
            {doneCount}/{tasks.length}
          </span>
        </div>
      )}

      {/* ── Task grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-5">
        <AnimatePresence mode="popLayout">
          {filtered.map((task, i) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
            >
              <TaskCard
                task={task}
                childId={childId}
                onComplete={(r) => handleComplete(task.id, r)}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* ── Empty filtered state ── */}
      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <p className="text-4xl mb-2">🔍</p>
          <p className="text-sm text-kk-text-muted">
            No {activeFilter} tasks available right now.
          </p>
          <button
            onClick={() => setActiveFilter("all")}
            className="mt-3 text-sm text-kk-primary font-medium underline"
          >
            Show all tasks
          </button>
        </motion.div>
      )}
    </div>
  );
}
