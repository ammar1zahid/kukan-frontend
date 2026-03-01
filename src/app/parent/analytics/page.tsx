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
import AnalyticsCharts from "@/components/AnalyticsCharts";
import { motion } from "framer-motion";

export default function ParentAnalyticsPage() {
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

  function downloadWeeklyReport() {
    if (!analytics) return;
    const childName = children.find((c) => c.id === selectedChild)?.name || "Child";
    const report = [
      `Kukan Kids — Weekly Report for ${childName}`,
      `Generated: ${new Date().toLocaleDateString()}`,
      ``,
      `── Summary ──`,
      `Total XP: ${analytics.total_xp}`,
      `Level: ${analytics.level}`,
      `Tasks Completed: ${analytics.tasks_completed}`,
      `Average Score: ${analytics.avg_score}%`,
      `Time Spent: ${analytics.time_spent_minutes} minutes`,
      `Streak: ${analytics.streak_days} days`,
      `Completion Rate: ${analytics.completion_rate}%`,
      ``,
      `── Skill Breakdown ──`,
      ...Object.entries(analytics.skill_breakdown).map(
        ([skill, score]) => `  ${skill}: ${score}%`
      ),
      ``,
      `── Weekly XP ──`,
      ...analytics.weekly_xp.map(
        (xp, i) => `  Day ${i + 1}: ${xp} XP`
      ),
      ``,
      `── Recent Results ──`,
      ...results.map((r) => {
        const task = tasks.find((t) => t.id === r.task_id);
        return `  ${task?.title || r.task_id} — Score: ${r.score}% — ${r.time_taken}s — ${new Date(r.completed_at).toLocaleDateString()}`;
      }),
    ].join("\n");

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kukan-kids-report-${childName.toLowerCase().replace(/\s+/g, "-")}-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-kk-text-primary">
            Analytics
          </h1>
          <p className="text-sm text-kk-text-secondary mt-0.5">
            Detailed performance & productivity insights
          </p>
        </div>
        <div className="flex gap-2 items-center flex-wrap">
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
          {analytics && (
            <button
              onClick={downloadWeeklyReport}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-white text-kk-text-secondary border border-kk-border hover:bg-kk-surface-alt transition-all min-h-[44px]"
            >
              📥 Download Report
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 bg-white rounded-2xl animate-shimmer"
            />
          ))}
        </div>
      ) : analytics ? (
        <>
          <AnalyticsCharts
            weeklyXP={analytics.weekly_xp}
            completionRate={analytics.completion_rate}
            avgScore={analytics.avg_score}
            skillBreakdown={analytics.skill_breakdown}
          />

          {/* Time vs Productivity */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-5 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-kk-text-primary mb-4">
              ⏱ Time vs Productivity
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-kk-surface-alt rounded-xl text-center">
                <p className="text-lg font-bold text-kk-text-primary">
                  {analytics.time_spent_minutes}m
                </p>
                <p className="text-xs text-kk-text-muted">Time Spent</p>
              </div>
              <div className="p-3 bg-kk-surface-alt rounded-xl text-center">
                <p className="text-lg font-bold text-kk-text-primary">
                  {analytics.tasks_completed}
                </p>
                <p className="text-xs text-kk-text-muted">Tasks Done</p>
              </div>
              <div className="p-3 bg-kk-surface-alt rounded-xl text-center">
                <p className="text-lg font-bold text-kk-text-primary">
                  {analytics.tasks_completed > 0
                    ? Math.round(
                        analytics.time_spent_minutes /
                          analytics.tasks_completed
                      )
                    : 0}
                  m
                </p>
                <p className="text-xs text-kk-text-muted">Avg per Task</p>
              </div>
              <div className="p-3 bg-kk-surface-alt rounded-xl text-center">
                <p className="text-lg font-bold text-kk-text-primary">
                  {analytics.time_spent_minutes > 0
                    ? Math.round(
                        analytics.total_xp / analytics.time_spent_minutes
                      )
                    : 0}
                </p>
                <p className="text-xs text-kk-text-muted">XP per Minute</p>
              </div>
            </div>
          </motion.div>

          {/* Recent activity */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-5 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-kk-text-primary mb-4">
              📋 Recent Task Results
            </h3>
            {results.length === 0 ? (
              <p className="text-sm text-kk-text-muted">
                No completed tasks yet
              </p>
            ) : (
              <div className="space-y-2">
                {results.map((r, i) => {
                  const task = tasks.find((t) => t.id === r.task_id);
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 bg-kk-surface-alt rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">
                          {task?.icon || "📝"}
                        </span>
                        <div>
                          <p className="text-sm font-medium">
                            {task?.title || r.task_id}
                          </p>
                          <p className="text-xs text-kk-text-muted">
                            {new Date(r.completed_at).toLocaleDateString()} •{" "}
                            {r.time_taken}s
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-sm font-bold ${
                          r.score >= 80
                            ? "text-kk-success"
                            : r.score >= 60
                            ? "text-kk-warning"
                            : "text-kk-danger"
                        }`}
                      >
                        {r.score}%
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </>
      ) : (
        <p className="text-kk-text-muted text-center py-12">
          No analytics available
        </p>
      )}
    </div>
  );
}
