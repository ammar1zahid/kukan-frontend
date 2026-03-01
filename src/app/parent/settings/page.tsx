"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import ParentSidebar from "@/components/ParentSidebar";
import ParentMobileNav from "@/components/ParentMobileNav";
import {
  getChildren,
  updateChildProfile,
  updateScreenTime,
  updateContentFilters,
} from "@/services/api";
import type { User } from "@/types";
import { motion } from "framer-motion";

const ageGroups = ["4-6", "6-8", "8-10", "10-12"];

export default function ParentSettingsPage() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [children, setChildren] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingChild, setEditingChild] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");
  const [screenTimes, setScreenTimes] = useState<Record<string, number>>({});
  const [filters, setFilters] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "parent")) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (user && user.role === "parent") {
      getChildren(user.id).then((kids) => {
        setChildren(kids);
        const times: Record<string, number> = {};
        const f: Record<string, string[]> = {};
        kids.forEach((k) => {
          times[k.id] = 60;
          f[k.id] = ["ai", "timed"];
        });
        setScreenTimes(times);
        setFilters(f);
        setLoading(false);
      });
    }
  }, [user]);

  async function handleSaveChild() {
    if (!editingChild) return;
    setSaving(true);
    try {
      const updated = await updateChildProfile(editingChild.id, {
        name: editingChild.name,
        age: editingChild.age,
        age_group: editingChild.age_group,
        avatar: editingChild.avatar,
      });
      setChildren((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );
      setEditingChild(null);
      setSaveMsg("Saved!");
      setTimeout(() => setSaveMsg(""), 2000);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveScreenTime(childId: string) {
    await updateScreenTime(childId, screenTimes[childId] || 60);
    setSaveMsg("Screen time updated!");
    setTimeout(() => setSaveMsg(""), 2000);
  }

  async function handleToggleFilter(childId: string, filter: string) {
    const current = filters[childId] || [];
    const updated = current.includes(filter)
      ? current.filter((f) => f !== filter)
      : [...current, filter];
    setFilters((prev) => ({ ...prev, [childId]: updated }));
    await updateContentFilters(childId, updated);
  }

  if (isLoading || !user || user.role !== "parent") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-kk-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-kk-bg flex">
      <ParentSidebar />
      <main className="flex-1 md:ml-56 pb-20 md:pb-0">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-kk-text-primary">
              Settings
            </h1>
            <p className="text-sm text-kk-text-secondary mt-0.5">
              Manage your account and child profiles
            </p>
          </div>

          {saveMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="px-4 py-2 bg-kk-success/10 text-kk-success rounded-xl text-sm font-medium"
            >
              ✓ {saveMsg}
            </motion.div>
          )}

          {/* Parent account */}
          <section className="bg-white rounded-2xl p-5 shadow-sm">
            <h2 className="text-base font-semibold text-kk-text-primary mb-4">
              👤 Your Account
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-kk-text-secondary">Name</span>
                <span className="text-sm font-medium text-kk-text-primary">
                  {user.name}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-kk-text-secondary">Email</span>
                <span className="text-sm font-medium text-kk-text-primary">
                  {user.email}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-kk-text-secondary">Plan</span>
                <span className="text-sm font-medium text-kk-primary">
                  {user.subscription_tier || "Free"}
                </span>
              </div>
              <hr className="border-kk-border" />
              <button
                onClick={() => {
                  logout();
                  router.replace("/login");
                }}
                className="text-sm text-kk-danger hover:underline"
              >
                Log out
              </button>
            </div>
          </section>

          {/* Child profiles */}
          <section className="bg-white rounded-2xl p-5 shadow-sm">
            <h2 className="text-base font-semibold text-kk-text-primary mb-4">
              👧 Child Profiles
            </h2>
            {loading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-16 bg-kk-surface-alt rounded-xl" />
              </div>
            ) : children.length === 0 ? (
              <p className="text-sm text-kk-text-muted">
                No children linked to your account.
              </p>
            ) : (
              <div className="space-y-4">
                {children.map((child) => (
                  <div
                    key={child.id}
                    className="p-4 rounded-xl border border-kk-border"
                  >
                    {editingChild?.id === child.id ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <label className="block">
                            <span className="text-xs font-medium text-kk-text-secondary">
                              Name
                            </span>
                            <input
                              type="text"
                              value={editingChild.name}
                              onChange={(e) =>
                                setEditingChild({
                                  ...editingChild,
                                  name: e.target.value,
                                })
                              }
                              className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                            />
                          </label>
                          <label className="block">
                            <span className="text-xs font-medium text-kk-text-secondary">
                              Age
                            </span>
                            <input
                              type="number"
                              min={4}
                              max={12}
                              value={editingChild.age || 6}
                              onChange={(e) =>
                                setEditingChild({
                                  ...editingChild,
                                  age: Number(e.target.value),
                                })
                              }
                              className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                            />
                          </label>
                        </div>
                        <label className="block">
                          <span className="text-xs font-medium text-kk-text-secondary">
                            Age Group
                          </span>
                          <select
                            value={editingChild.age_group || "4-6"}
                            onChange={(e) =>
                              setEditingChild({
                                ...editingChild,
                                age_group: e.target.value,
                              })
                            }
                            className="w-full mt-1 px-3 py-2 rounded-lg border border-kk-border text-sm"
                          >
                            {ageGroups.map((ag) => (
                              <option key={ag} value={ag}>
                                {ag}
                              </option>
                            ))}
                          </select>
                        </label>
                        <div className="flex gap-2">
                          <button
                            onClick={handleSaveChild}
                            disabled={saving}
                            className="px-4 py-2 rounded-lg bg-kk-primary text-white text-xs font-medium"
                          >
                            {saving ? "Saving..." : "Save"}
                          </button>
                          <button
                            onClick={() => setEditingChild(null)}
                            className="px-4 py-2 rounded-lg bg-kk-surface-alt text-kk-text-secondary text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {child.avatar === "fox"
                              ? "🦊"
                              : child.avatar === "bunny"
                              ? "🐰"
                              : child.avatar === "bear"
                              ? "🐻"
                              : child.avatar === "panda"
                              ? "🐼"
                              : child.avatar === "cat"
                              ? "🐱"
                              : child.avatar === "owl"
                              ? "🦉"
                              : "🧒"}
                          </span>
                          <div>
                            <p className="font-medium text-sm text-kk-text-primary">
                              {child.name}
                            </p>
                            <p className="text-xs text-kk-text-muted">
                              Age {child.age} • {child.age_group} • Level{" "}
                              {child.level} • {child.xp} XP
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => setEditingChild({ ...child })}
                          className="px-3 py-1.5 rounded-lg bg-kk-surface-alt text-kk-text-secondary text-xs hover:bg-kk-primary hover:text-white transition-all"
                        >
                          Edit
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Per-child screen time */}
          <section className="bg-white rounded-2xl p-5 shadow-sm">
            <h2 className="text-base font-semibold text-kk-text-primary mb-4">
              ⏰ Screen Time Limits
            </h2>
            <div className="space-y-4">
              {children.map((child) => (
                <div key={child.id} className="flex items-center gap-4">
                  <span className="text-sm font-medium w-20 text-kk-text-primary">
                    {child.name}
                  </span>
                  <input
                    type="range"
                    min={15}
                    max={120}
                    step={15}
                    value={screenTimes[child.id] || 60}
                    onChange={(e) =>
                      setScreenTimes((prev) => ({
                        ...prev,
                        [child.id]: Number(e.target.value),
                      }))
                    }
                    className="flex-1 accent-kk-primary"
                  />
                  <span className="text-sm text-kk-text-secondary w-16 text-right">
                    {screenTimes[child.id] || 60} min
                  </span>
                  <button
                    onClick={() => handleSaveScreenTime(child.id)}
                    className="px-3 py-1.5 rounded-lg bg-kk-primary text-white text-xs font-medium"
                  >
                    Save
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Content filters */}
          <section className="bg-white rounded-2xl p-5 shadow-sm">
            <h2 className="text-base font-semibold text-kk-text-primary mb-4">
              🛡️ Content Filters
            </h2>
            {children.map((child) => (
              <div key={child.id} className="mb-4">
                <p className="text-sm font-medium text-kk-text-primary mb-2">
                  {child.name}
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: "ai", label: "AI Tasks" },
                    { key: "timed", label: "Timed Challenges" },
                    { key: "compete", label: "Competitive Mode" },
                    { key: "creative", label: "Creative Prompts" },
                  ].map((f) => {
                    const active = (filters[child.id] || []).includes(f.key);
                    return (
                      <button
                        key={f.key}
                        onClick={() => handleToggleFilter(child.id, f.key)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                          active
                            ? "bg-kk-primary text-white"
                            : "bg-kk-surface-alt text-kk-text-muted border border-kk-border"
                        }`}
                      >
                        {active ? "✓ " : ""}{f.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>

          {/* Data & Privacy */}
          <section className="bg-white rounded-2xl p-5 shadow-sm">
            <h2 className="text-base font-semibold text-kk-text-primary mb-4">
              🔒 Data & Privacy
            </h2>
            <div className="space-y-3">
              <button className="text-sm text-kk-primary hover:underline">
                Download all data (GDPR)
              </button>
              <br />
              <button className="text-sm text-kk-danger hover:underline">
                Delete account & data
              </button>
            </div>
          </section>
        </div>
      </main>
      <ParentMobileNav />
    </div>
  );
}
