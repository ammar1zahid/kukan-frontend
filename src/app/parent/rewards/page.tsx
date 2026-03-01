"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getChildren,
  getRewards,
  getChildRewards,
  approveReward,
} from "@/services/api";
import type { User, Reward, ChildReward } from "@/types";
import { motion, AnimatePresence } from "framer-motion";

export default function ParentRewardsPage() {
  const { user } = useAuth();
  const [children, setChildren] = useState<User[]>([]);
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [childRewards, setChildRewards] = useState<ChildReward[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getChildren(user.id), getRewards()]).then(([kids, r]) => {
      setChildren(kids);
      setRewards(r);
      if (kids.length > 0) setSelectedChild(kids[0].id);
    });
  }, [user]);

  useEffect(() => {
    if (selectedChild) {
      let cancelled = false;
      getChildRewards(selectedChild)
        .then((cr) => { if (!cancelled) setChildRewards(cr); })
        .finally(() => { if (!cancelled) setLoading(false); });
      return () => { cancelled = true; };
    }
  }, [selectedChild]);

  async function handleApprove(rewardId: string) {
    if (!user) return;
    const result = await approveReward(selectedChild, rewardId, user.id);
    setChildRewards((prev) =>
      prev.map((cr) =>
        cr.reward_id === rewardId ? { ...cr, status: result.status } : cr
      )
    );
  }

  const pending = childRewards.filter((cr) => cr.status === "requested");
  const approved = childRewards.filter(
    (cr) => cr.status === "approved" || cr.status === "unlocked"
  );

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-kk-text-primary">Rewards</h1>
          <p className="text-sm text-kk-text-secondary mt-0.5">
            Manage reward requests and approvals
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
                  : "bg-white text-kk-text-secondary border border-kk-border"
              }`}
            >
              {child.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-white rounded-2xl animate-shimmer" />
          ))}
        </div>
      ) : (
        <>
          {/* Pending */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="text-base font-semibold text-kk-text-primary mb-4 flex items-center gap-2">
              🔔 Pending Requests
              {pending.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-kk-warning text-white">
                  {pending.length}
                </span>
              )}
            </h3>
            {pending.length === 0 ? (
              <p className="text-sm text-kk-text-muted">
                No pending reward requests
              </p>
            ) : (
              <AnimatePresence>
                <div className="space-y-3">
                  {pending.map((cr) => {
                    const reward = rewards.find((r) => r.id === cr.reward_id);
                    if (!reward) return null;
                    return (
                      <motion.div
                        key={cr.reward_id}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center justify-between p-4 bg-kk-surface-alt rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{reward.icon}</span>
                          <div>
                            <p className="font-medium">{reward.name}</p>
                            <p className="text-xs text-kk-text-muted">
                              {reward.XP_required} XP • {reward.type}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleApprove(cr.reward_id)}
                            className="px-5 py-2 rounded-lg bg-kk-success text-white font-medium text-sm hover:bg-kk-success/90 min-h-[44px]"
                          >
                            Approve ✓
                          </button>
                          <button className="px-5 py-2 rounded-lg border border-kk-border text-kk-text-muted font-medium text-sm hover:bg-red-50 hover:text-kk-danger min-h-[44px]">
                            Deny
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </AnimatePresence>
            )}
          </div>

          {/* Approved / Unlocked */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="text-base font-semibold text-kk-text-primary mb-4">
              ✅ Approved & Unlocked
            </h3>
            {approved.length === 0 ? (
              <p className="text-sm text-kk-text-muted">
                No rewards approved yet
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {approved.map((cr) => {
                  const reward = rewards.find((r) => r.id === cr.reward_id);
                  if (!reward) return null;
                  return (
                    <div
                      key={cr.reward_id}
                      className="flex items-center gap-3 p-3 bg-kk-success-light rounded-xl"
                    >
                      <span className="text-2xl">{reward.icon}</span>
                      <div>
                        <p className="font-medium text-sm">{reward.name}</p>
                        <p className="text-xs text-green-700">{cr.status}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* All rewards catalog */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="text-base font-semibold text-kk-text-primary mb-4">
              📦 Reward Catalog
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {rewards.map((r) => (
                <div
                  key={r.id}
                  className="p-4 bg-kk-surface-alt rounded-xl text-center"
                >
                  <span className="text-3xl block mb-1">{r.icon}</span>
                  <p className="font-medium text-sm">{r.name}</p>
                  <p className="text-xs text-kk-text-muted">
                    {r.XP_required} XP • {r.type}
                  </p>
                  {r.parent_approval_required && (
                    <span className="inline-block mt-1 text-[10px] px-2 py-0.5 bg-kk-warning/20 text-kk-warning rounded-full">
                      Approval needed
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
