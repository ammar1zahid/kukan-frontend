"use client";

import React from "react";
import type { Task, TaskResult } from "@/types";

interface TaskSummaryProps {
  tasks: Task[];
  results: TaskResult[];
}

export default function TaskSummary({ tasks, results }: TaskSummaryProps) {
  const totalTasks = tasks.length;
  const completed = results.length;
  const avgScore =
    results.length > 0
      ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)
      : 0;
  const totalXP = results.reduce((sum, r) => {
    const task = tasks.find((t) => t.id === r.task_id);
    return sum + Math.round((task?.XP_value || 0) * (r.score / 100));
  }, 0);

  const stats = [
    { label: "Total Tasks", value: totalTasks, icon: "📋", color: "bg-kk-secondary-light" },
    { label: "Completed", value: completed, icon: "✅", color: "bg-kk-success-light" },
    { label: "Avg Score", value: `${avgScore}%`, icon: "📊", color: "bg-kk-primary-light" },
    { label: "XP Earned", value: totalXP, icon: "⭐", color: "bg-kk-creative-light" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`p-4 rounded-2xl ${stat.color} text-center`}
        >
          <span className="text-2xl block mb-1">{stat.icon}</span>
          <p className="text-xl font-bold text-kk-text-primary">{stat.value}</p>
          <p className="text-xs text-kk-text-secondary mt-0.5">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
