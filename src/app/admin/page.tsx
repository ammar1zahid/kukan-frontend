"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  getAllTasks,
  getAllRewards,
  createTask,
  updateTask,
  deleteTask,
  createReward,
  updateReward,
  deleteReward,
} from "@/services/api";
import type { Task, Reward } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

type Tab = "tasks" | "rewards";

const skillCategories = ["logic", "math", "creative", "language", "memory"] as const;
const taskTypes = ["mcq", "drag_drop", "timed", "tap_select", "memory_sequence", "short_text", "creative_prompt"] as const;
const ageGroups = ["4-6", "6-8", "8-10", "10-12"];

const defaultTask: Omit<Task, "id"> = {
  title: "",
  description: "",
  age_group: "4-6",
  skill_category: "logic",
  difficulty: 1,
  XP_value: 20,
  time_limit: 60,
  type: "mcq",
  answer_schema: {},
  AI_generated_flag: false,
  icon: "🧩",
};

const defaultReward: Omit<Reward, "id"> = {
  name: "",
  type: "badge",
  XP_required: 50,
  parent_approval_required: false,
  icon: "🏅",
};

export default function AdminPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("tasks");
  const [search, setSearch] = useState("");

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Partial<Task> | null>(null);
  const [editingReward, setEditingReward] = useState<Partial<Reward> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  const loadData = useCallback(async () => {
    const [t, r] = await Promise.all([getAllTasks(), getAllRewards()]);
    setTasks(t);
    setRewards(r);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── TASK CRUD ──
  function openNewTask() {
    setEditingTask({ ...defaultTask });
    setEditingReward(null);
    setShowModal(true);
  }

  function openEditTask(task: Task) {
    setEditingTask({ ...task });
    setEditingReward(null);
    setShowModal(true);
  }

  async function handleSaveTask() {
    if (!editingTask || !editingTask.title) return;
    setSaving(true);
    try {
      if (editingTask.id) {
        const updated = await updateTask(editingTask.id, editingTask);
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const created = await createTask(editingTask as Omit<Task, "id">);
        setTasks((prev) => [...prev, created]);
      }
      setShowModal(false);
      setEditingTask(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteTask(taskId: string) {
    if (!confirm("Delete this task?")) return;
    await deleteTask(taskId);
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  }

  // ── REWARD CRUD ──
  function openNewReward() {
    setEditingReward({ ...defaultReward });
    setEditingTask(null);
    setShowModal(true);
  }

  function openEditReward(reward: Reward) {
    setEditingReward({ ...reward });
    setEditingTask(null);
    setShowModal(true);
  }

  async function handleSaveReward() {
    if (!editingReward || !editingReward.name) return;
    setSaving(true);
    try {
      if (editingReward.id) {
        const updated = await updateReward(editingReward.id, editingReward);
        setRewards((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      } else {
        const created = await createReward(editingReward as Omit<Reward, "id">);
        setRewards((prev) => [...prev, created]);
      }
      setShowModal(false);
      setEditingReward(null);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteReward(rewardId: string) {
    if (!confirm("Delete this reward?")) return;
    await deleteReward(rewardId);
    setRewards((prev) => prev.filter((r) => r.id !== rewardId));
  }

  // ── Filters ──
  const filteredTasks = tasks.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.skill_category.toLowerCase().includes(search.toLowerCase()) ||
      t.age_group.includes(search)
  );

  const filteredRewards = rewards.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-kk-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-kk-bg">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-kk-border px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-kk-text-primary">
              Admin CMS
            </h1>
            <p className="text-xs text-kk-text-muted">
              Manage tasks & rewards
            </p>
          </div>
          <button
            onClick={() => {
              localStorage.removeItem("kk_user");
              router.replace("/login");
            }}
            className="text-xs text-kk-text-muted hover:text-kk-danger"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-kk-primary">{tasks.length}</p>
            <p className="text-xs text-kk-text-muted">Tasks</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-kk-secondary">{rewards.length}</p>
            <p className="text-xs text-kk-text-muted">Rewards</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-kk-creative">
              {tasks.filter((t) => t.AI_generated_flag).length}
            </p>
            <p className="text-xs text-kk-text-muted">AI Tasks</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-kk-success">
              {new Set(tasks.map((t) => t.skill_category)).size}
            </p>
            <p className="text-xs text-kk-text-muted">Categories</p>
          </div>
        </div>

        {/* Tabs + Search + Create */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            <button
              onClick={() => { setTab("tasks"); setSearch(""); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === "tasks"
                  ? "bg-kk-primary text-white"
                  : "bg-white text-kk-text-secondary border border-kk-border"
              }`}
            >
              Tasks ({tasks.length})
            </button>
            <button
              onClick={() => { setTab("rewards"); setSearch(""); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === "rewards"
                  ? "bg-kk-primary text-white"
                  : "bg-white text-kk-text-secondary border border-kk-border"
              }`}
            >
              Rewards ({rewards.length})
            </button>
          </div>

          <input
            type="text"
            placeholder={`Search ${tab}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-[180px] px-4 py-2 rounded-xl border border-kk-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30"
          />

          <button
            onClick={tab === "tasks" ? openNewTask : openNewReward}
            className="px-4 py-2 rounded-lg bg-kk-success text-white text-sm font-medium hover:bg-kk-success/90 transition-all min-h-[40px]"
          >
            + Create {tab === "tasks" ? "Task" : "Reward"}
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-white rounded-xl animate-shimmer" />
            ))}
          </div>
        ) : tab === "tasks" ? (
          <div className="space-y-3">
            {filteredTasks.length === 0 && (
              <p className="text-sm text-kk-text-muted text-center py-8">
                No tasks found. Create one!
              </p>
            )}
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
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditTask(task)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-kk-surface-alt text-kk-text-secondary hover:bg-kk-primary hover:text-white transition-all"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-kk-surface-alt text-kk-text-muted hover:bg-red-100 hover:text-kk-danger transition-all"
                    >
                      Delete
                    </button>
                  </div>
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
        ) : (
          <div className="space-y-3">
            {filteredRewards.length === 0 && (
              <p className="text-sm text-kk-text-muted text-center py-8">
                No rewards found. Create one!
              </p>
            )}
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
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditReward(reward)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-kk-surface-alt text-kk-text-secondary hover:bg-kk-primary hover:text-white transition-all"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteReward(reward.id)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-kk-surface-alt text-kk-text-muted hover:bg-red-100 hover:text-kk-danger transition-all"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ── Modal: Create / Edit ── */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
            onClick={() => { setShowModal(false); setEditingTask(null); setEditingReward(null); }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6"
            >
              {/* Task form */}
              {editingTask && (
                <>
                  <h2 className="text-lg font-bold text-kk-text-primary mb-4">
                    {editingTask.id ? "Edit Task" : "Create New Task"}
                  </h2>
                  <div className="space-y-3">
                    <label className="block">
                      <span className="text-xs font-medium text-kk-text-secondary">Title</span>
                      <input
                        type="text"
                        value={editingTask.title || ""}
                        onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30"
                        placeholder="Task title"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-kk-text-secondary">Description</span>
                      <textarea
                        value={editingTask.description || ""}
                        onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                        rows={2}
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30"
                        placeholder="Short description"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">Skill Category</span>
                        <select
                          value={editingTask.skill_category || "logic"}
                          onChange={(e) => setEditingTask({ ...editingTask, skill_category: e.target.value as Task["skill_category"] })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        >
                          {skillCategories.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">Task Type</span>
                        <select
                          value={editingTask.type || "mcq"}
                          onChange={(e) => setEditingTask({ ...editingTask, type: e.target.value as Task["type"] })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        >
                          {taskTypes.map((t) => (
                            <option key={t} value={t}>{t.replace("_", " ")}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">Age Group</span>
                        <select
                          value={editingTask.age_group || "4-6"}
                          onChange={(e) => setEditingTask({ ...editingTask, age_group: e.target.value })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        >
                          {ageGroups.map((ag) => (
                            <option key={ag} value={ag}>{ag}</option>
                          ))}
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">Difficulty (1-5)</span>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          value={editingTask.difficulty ?? 1}
                          onChange={(e) => setEditingTask({ ...editingTask, difficulty: Number(e.target.value) })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">XP Value</span>
                        <input
                          type="number"
                          min={5}
                          max={200}
                          value={editingTask.XP_value ?? 20}
                          onChange={(e) => setEditingTask({ ...editingTask, XP_value: Number(e.target.value) })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">Time Limit (sec)</span>
                        <input
                          type="number"
                          min={10}
                          max={300}
                          value={editingTask.time_limit ?? 60}
                          onChange={(e) => setEditingTask({ ...editingTask, time_limit: Number(e.target.value) })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">Icon (emoji)</span>
                        <input
                          type="text"
                          value={editingTask.icon || ""}
                          onChange={(e) => setEditingTask({ ...editingTask, icon: e.target.value })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                          placeholder="🧩"
                        />
                      </label>
                    </div>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingTask.AI_generated_flag ?? false}
                        onChange={(e) => setEditingTask({ ...editingTask, AI_generated_flag: e.target.checked })}
                        className="w-4 h-4 accent-kk-primary rounded"
                      />
                      <span className="text-xs text-kk-text-secondary">AI generated task</span>
                    </label>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleSaveTask}
                      disabled={saving || !editingTask.title}
                      className="flex-1 py-2.5 rounded-xl bg-kk-primary text-white font-medium text-sm hover:bg-kk-primary/90 disabled:opacity-50 transition-all"
                    >
                      {saving ? "Saving..." : editingTask.id ? "Update Task" : "Create Task"}
                    </button>
                    <button
                      onClick={() => { setShowModal(false); setEditingTask(null); }}
                      className="px-6 py-2.5 rounded-xl bg-kk-surface-alt text-kk-text-secondary text-sm font-medium hover:bg-kk-border transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}

              {/* Reward form */}
              {editingReward && (
                <>
                  <h2 className="text-lg font-bold text-kk-text-primary mb-4">
                    {editingReward.id ? "Edit Reward" : "Create New Reward"}
                  </h2>
                  <div className="space-y-3">
                    <label className="block">
                      <span className="text-xs font-medium text-kk-text-secondary">Name</span>
                      <input
                        type="text"
                        value={editingReward.name || ""}
                        onChange={(e) => setEditingReward({ ...editingReward, name: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30"
                        placeholder="Reward name"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">Type</span>
                        <select
                          value={editingReward.type || "badge"}
                          onChange={(e) => setEditingReward({ ...editingReward, type: e.target.value as "badge" | "real_world" })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        >
                          <option value="badge">Badge</option>
                          <option value="real_world">Real World</option>
                        </select>
                      </label>
                      <label className="block">
                        <span className="text-xs font-medium text-kk-text-secondary">XP Required</span>
                        <input
                          type="number"
                          min={0}
                          value={editingReward.XP_required ?? 50}
                          onChange={(e) => setEditingReward({ ...editingReward, XP_required: Number(e.target.value) })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        />
                      </label>
                    </div>
                    <label className="block">
                      <span className="text-xs font-medium text-kk-text-secondary">Icon (emoji)</span>
                      <input
                        type="text"
                        value={editingReward.icon || ""}
                        onChange={(e) => setEditingReward({ ...editingReward, icon: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                        placeholder="🏅"
                      />
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={editingReward.parent_approval_required ?? false}
                        onChange={(e) => setEditingReward({ ...editingReward, parent_approval_required: e.target.checked })}
                        className="w-4 h-4 accent-kk-primary rounded"
                      />
                      <span className="text-xs text-kk-text-secondary">Requires parent approval</span>
                    </label>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={handleSaveReward}
                      disabled={saving || !editingReward.name}
                      className="flex-1 py-2.5 rounded-xl bg-kk-primary text-white font-medium text-sm hover:bg-kk-primary/90 disabled:opacity-50 transition-all"
                    >
                      {saving ? "Saving..." : editingReward.id ? "Update Reward" : "Create Reward"}
                    </button>
                    <button
                      onClick={() => { setShowModal(false); setEditingReward(null); }}
                      className="px-6 py-2.5 rounded-xl bg-kk-surface-alt text-kk-text-secondary text-sm font-medium hover:bg-kk-border transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
