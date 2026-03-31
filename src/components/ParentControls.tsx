"use client";

import React, { useEffect, useState } from "react";
import type { Reward, ChildReward, User } from "@/types";
import {
  getRewards,
  getChildRewards,
  getChildren,
  approveReward,
  denyReward,
  updateScreenTime,
} from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";

interface ParentControlsProps {
  parentId: string;
}

export default function ParentControls({ parentId }: ParentControlsProps) {
  const [children, setChildren] = useState<User[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [childRewards, setChildRewards] = useState<ChildReward[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [timeLimits, setTimeLimits] = useState<Record<string, number>>({});

  useEffect(() => {
    async function load() {
      const [kids, allRewards] = await Promise.all([
        getChildren(parentId),
        getRewards(),
      ]);
      setChildren(kids);
      setRewards(allRewards);
      if (kids.length > 0) {
        setSelectedChild(kids[0].id);
        const cr = await getChildRewards(kids[0].id);
        setChildRewards(cr);
        // Default time limits
        const limits: Record<string, number> = {};
        kids.forEach((k) => (limits[k.id] = 60));
        setTimeLimits(limits);
      }
      setLoading(false);
    }
    load();
  }, [parentId]);

  useEffect(() => {
    if (selectedChild) {
      getChildRewards(selectedChild).then(setChildRewards);
    }
  }, [selectedChild]);

  async function handleApprove(rewardId: string) {
    const result = await approveReward(selectedChild, rewardId, parentId);
    setChildRewards((prev) =>
      prev.map((cr) =>
        cr.reward_id === rewardId ? { ...cr, status: result.status } : cr
      )
    );
  }

  async function handleDeny(rewardId: string) {
    await denyReward(selectedChild, rewardId, parentId);
    setChildRewards((prev) =>
      prev.filter((cr) => cr.reward_id !== rewardId)
    );
  }

  const pendingRequests = childRewards.filter(
    (cr) => cr.status === "requested"
  );

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-kk-surface-alt rounded w-48" />
        <div className="h-32 bg-kk-surface-alt rounded-2xl" />
        <div className="h-32 bg-kk-surface-alt rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Child selector */}
      <div>
        <label className="text-sm font-medium text-kk-text-secondary mb-2 block">
          Select Child
        </label>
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

      {/* Pending reward approvals */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h3 className="text-base font-semibold text-kk-text-primary mb-4 flex items-center gap-2">
          🔔 Pending Approvals
          {pendingRequests.length > 0 && (
            <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-kk-warning text-white">
              {pendingRequests.length}
            </span>
          )}
        </h3>
        {pendingRequests.length === 0 ? (
          <p className="text-sm text-kk-text-muted">No pending requests</p>
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {pendingRequests.map((cr) => {
                const reward = rewards.find((r) => r.id === cr.reward_id);
                if (!reward) return null;
                return (
                  <motion.div
                    key={cr.reward_id}
                    layout
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center justify-between p-3 bg-kk-surface-alt rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{reward.icon}</span>
                      <div>
                        <p className="font-medium text-sm">{reward.name}</p>
                        <p className="text-xs text-kk-text-muted">
                          {reward.XP_required} XP • {reward.type}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(cr.reward_id)}
                        className="px-4 py-2 text-xs font-medium rounded-lg bg-kk-success text-white hover:bg-kk-success/90 min-h-[40px]"
                      >
                        Approve ✓
                      </button>
                      <button
                        onClick={() => handleDeny(cr.reward_id)}
                        className="px-4 py-2 text-xs font-medium rounded-lg bg-kk-surface-alt text-kk-text-muted border border-kk-border hover:bg-red-50 hover:text-kk-danger min-h-[40px]"
                      >
                        Deny ✕
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>

      {/* Screen time controls */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h3 className="text-base font-semibold text-kk-text-primary mb-4">
          ⏰ Daily Screen Time
        </h3>
        {children.map((child) => (
          <div key={child.id} className="flex items-center gap-4 mb-3">
            <span className="text-sm font-medium w-16">{child.name}</span>
            <input
              type="range"
              min={15}
              max={120}
              step={15}
              value={timeLimits[child.id] || 60}
              onChange={(e) => {
                const val = Number(e.target.value);
                setTimeLimits((prev) => ({
                  ...prev,
                  [child.id]: val,
                }));
                updateScreenTime(child.id, val).catch(() => {});
              }}
              className="flex-1 accent-kk-primary"
            />
            <span className="text-sm text-kk-text-secondary w-16 text-right">
              {timeLimits[child.id] || 60} min
            </span>
          </div>
        ))}
      </div>

      {/* Content filters */}
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <h3 className="text-base font-semibold text-kk-text-primary mb-4">
          🛡️ Content Filters
        </h3>
        <div className="space-y-3">
          {[
            { label: "AI-generated tasks", key: "ai", defaultOn: true },
            { label: "Timed challenges", key: "timed", defaultOn: true },
            { label: "Competitive mode", key: "compete", defaultOn: false },
          ].map((filter) => (
            <label
              key={filter.key}
              className="flex items-center justify-between cursor-pointer"
            >
              <span className="text-sm text-kk-text-secondary">
                {filter.label}
              </span>
              <input
                type="checkbox"
                defaultChecked={filter.defaultOn}
                className="w-5 h-5 accent-kk-primary rounded"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
