"use client";

import React, { useState } from "react";
import type { Task, Reward } from "@/types";

interface AdminTaskEditorProps {
  tasks: Task[];
  rewards: Reward[];
}

export default function AdminTaskEditor({
  tasks,
  rewards,
}: AdminTaskEditorProps) {
  const [tab, setTab] = useState<"tasks" | "rewards">("tasks");
  const [search, setSearch] = useState("");

  const filteredTasks = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.skill_category.toLowerCase().includes(search.toLowerCase())
  );

  const filteredRewards = rewards.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("tasks")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            tab === "tasks"
              ? "bg-kk-primary text-white"
              : "bg-white text-kk-text-secondary border border-kk-border"
          }`}
        >
          Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setTab("rewards")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            tab === "rewards"
              ? "bg-kk-primary text-white"
              : "bg-white text-kk-text-secondary border border-kk-border"
          }`}
        >
          Rewards ({rewards.length})
        </button>
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder={`Search ${tab}...`}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-4 py-2.5 rounded-xl border border-kk-border bg-white text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-kk-primary/30"
      />

      {/* Task list */}
      {tab === "tasks" && (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-kk-border"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{task.icon}</span>
                  <div>
                    <h4 className="font-medium text-sm">{task.title}</h4>
                    <p className="text-xs text-kk-text-muted">
                      {task.description}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono bg-kk-surface-alt px-2 py-1 rounded">
                  {task.id}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-2 py-0.5 text-xs rounded-full bg-kk-secondary-light text-blue-700">
                  {task.skill_category}
                </span>
                <span className="px-2 py-0.5 text-xs rounded-full bg-kk-surface-alt text-kk-text-secondary">
                  Diff: {task.difficulty}
                </span>
                <span className="px-2 py-0.5 text-xs rounded-full bg-kk-primary-light text-kk-primary">
                  +{task.XP_value} XP
                </span>
                <span className="px-2 py-0.5 text-xs rounded-full bg-kk-surface-alt text-kk-text-secondary">
                  {task.type}
                </span>
                <span className="px-2 py-0.5 text-xs rounded-full bg-kk-surface-alt text-kk-text-secondary">
                  {task.age_group}
                </span>
                {task.AI_generated_flag && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-kk-creative-light text-purple-700">
                    AI
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reward list */}
      {tab === "rewards" && (
        <div className="space-y-3">
          {filteredRewards.map((reward) => (
            <div
              key={reward.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-kk-border flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{reward.icon}</span>
                <div>
                  <h4 className="font-medium text-sm">{reward.name}</h4>
                  <p className="text-xs text-kk-text-muted">
                    {reward.type} • {reward.XP_required} XP
                    {reward.parent_approval_required && " • Needs approval"}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono bg-kk-surface-alt px-2 py-1 rounded">
                {reward.id}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
