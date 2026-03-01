"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getChildren,
  getParentAnalytics,
  getAssignedTasks,
  getTaskResults,
} from "@/services/api";
import type { User, AnalyticsData, Task, TaskResult } from "@/types";
import SkillRadar from "@/components/SkillRadar";
import TaskSummary from "@/components/TaskSummary";
import { XPTimeline, CompletionDonut } from "@/components/AnalyticsCharts";
import { motion } from "framer-motion";

export default function ParentDashboardPage() {
  const { user } = useAuth();
  const [children, setChildren] = useState<User[]>([]);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [results, setResults] = useState<TaskResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getChildren(user.id).then((kids) => {
      setChildren(kids);
      if (kids.length > 0) setSelectedChild(kids[0].id);
    });
  }, [user]);

  useEffect(() => {
    if (!selectedChild) return;
    let cancelled = false;
    Promise.all([
      getParentAnalytics(selectedChild),
      getAssignedTasks(selectedChild),
      getTaskResults(selectedChild),
    ])
      .then(([a, t, r]) => {
        if (cancelled) return;
        setAnalytics(a);
        setTasks(t);
        setResults(r);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [selectedChild]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-kk-text-primary">
            Dashboard
          </h1>
          <p className="text-sm text-kk-text-secondary mt-0.5">
            Overview of your children&apos;s learning progress
          </p>
        </div>
        <div className="flex gap-2">
          {children.map((child) => (
            <button
              key={child.id}
              onClick={() => setSelectedChild(child.id)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all min-h-[44px] ${
                selectedChild === child.id
                  ? "bg-kk-primary text-white shadow-md"
                  : "bg-white text-kk-text-secondary border border-kk-border hover:bg-kk-surface-alt"
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-48 bg-white rounded-2xl animate-shimmer"
            />
          ))}
        </div>
      ) : analytics ? (
        <>
          {/* Quick stats */}
          <TaskSummary tasks={tasks} results={results} />

          {/* Analytics grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* XP Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-kk-text-primary mb-4">
                📈 XP This Week
              </h3>
              <XPTimeline weeklyXP={analytics.weekly_xp} />
            </motion.div>

            {/* Skill Radar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-kk-text-primary mb-4">
                🧠 Skill Radar
              </h3>
              <SkillRadar skills={analytics.skill_breakdown} />
            </motion.div>

            {/* Completion rate */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl p-5 shadow-sm text-center"
            >
              <h3 className="text-sm font-semibold text-kk-text-primary mb-4">
                ✅ Task Completion
              </h3>
              <CompletionDonut completionRate={analytics.completion_rate} />
              <p className="text-sm text-kk-text-secondary mt-3">
                Average Score: <b>{analytics.avg_score}%</b>
              </p>
            </motion.div>

            {/* Quick metrics */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-kk-text-primary mb-4">
                📊 Quick Metrics
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-kk-text-secondary">
                    🔥 Streak
                  </span>
                  <span className="font-bold text-kk-primary">
                    {analytics.streak_days} days
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-kk-text-secondary">
                    ⏱ Time Spent
                  </span>
                  <span className="font-bold text-kk-secondary">
                    {analytics.time_spent_minutes} min
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-kk-text-secondary">
                    ⭐ Total XP
                  </span>
                  <span className="font-bold text-kk-creative">
                    {analytics.total_xp}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-kk-text-secondary">
                    📚 Level
                  </span>
                  <span className="font-bold text-kk-success">
                    {analytics.level}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      ) : (
        <p className="text-kk-text-muted text-center py-12">
          No analytics available
        </p>
      )}
    </div>
  );
}
