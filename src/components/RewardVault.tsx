"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Reward, ChildReward } from "@/types";
import { getRewards, getChildRewards, requestReward, unlockReward } from "@/services/api";

interface RewardVaultProps {
  childId: string;
  childXP: number;
}

export default function RewardVault({ childId, childXP }: RewardVaultProps) {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [childRewards, setChildRewards] = useState<ChildReward[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getRewards(), getChildRewards(childId)])
      .then(([r, cr]) => {
        setRewards(r);
        setChildRewards(cr);
      })
      .finally(() => setLoading(false));
  }, [childId]);

  async function handleRequest(rewardId: string) {
    const result = await requestReward(childId, rewardId);
    setChildRewards((prev) => [...prev, result]);
  }

  function getStatus(rewardId: string) {
    return childRewards.find((cr) => cr.reward_id === rewardId)?.status;
  }

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-44 lg:h-52 rounded-2xl lg:rounded-3xl bg-white animate-shimmer" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-5">
      <AnimatePresence>
        {rewards.map((r) => {
          const status = getStatus(r.id);
          const canAfford = childXP >= r.XP_required;
          const progress = Math.min((childXP / r.XP_required) * 100, 100);

          return (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02 }}
              className={`relative p-4 lg:p-5 rounded-2xl lg:rounded-3xl bg-white shadow-sm hover:shadow-md border-2 transition-all ${
                status === "unlocked"
                  ? "border-kk-success"
                  : status === "requested"
                  ? "border-kk-warning"
                  : status === "approved"
                  ? "border-kk-primary"
                  : "border-kk-border"
              }`}
            >
              <div className="text-center">
                <div className="w-14 h-14 lg:w-16 lg:h-16 mx-auto rounded-2xl bg-kk-surface-alt flex items-center justify-center mb-2">
                  <span className="text-3xl lg:text-4xl">{r.icon}</span>
                </div>
                <h4 className="font-semibold text-sm lg:text-base text-kk-text-primary">
                  {r.name}
                </h4>
                <p className="text-xs lg:text-sm text-kk-text-muted mt-1">
                  {r.XP_required} XP
                </p>

                {/* Progress bar */}
                {!status && (
                  <div className="mt-2 w-full bg-kk-surface-alt rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full bg-kk-primary rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}
              </div>

              {/* Action / Status */}
              <div className="mt-3 text-center">
                {status === "unlocked" && (
                  <span className="inline-block px-3 py-1.5 text-xs font-medium rounded-full bg-kk-success-light text-green-700">
                    ✅ Unlocked
                  </span>
                )}
                {status === "requested" && (
                  <span className="inline-block px-3 py-1.5 text-xs font-medium rounded-full bg-yellow-100 text-yellow-700">
                    ⏳ Pending
                  </span>
                )}
                {status === "approved" && (
                  <span className="inline-block px-3 py-1.5 text-xs font-medium rounded-full bg-kk-primary-light text-kk-primary">
                    🎁 Approved
                  </span>
                )}
                {!status && canAfford && r.parent_approval_required && (
                  <button
                    onClick={() => handleRequest(r.id)}
                    className="w-full py-2 rounded-lg bg-kk-secondary text-white font-medium text-xs hover:bg-kk-secondary/90 active:scale-[0.97] transition-all min-h-[40px]"
                  >
                    Request 🔔
                  </button>
                )}
                {!status && canAfford && !r.parent_approval_required && (
                  <button
                    onClick={async () => {
                      const result = await unlockReward(childId, r.id);
                      setChildRewards((prev) => [...prev, result]);
                    }}
                    className="w-full py-2 rounded-lg bg-kk-primary text-white font-medium text-xs hover:bg-kk-primary/90 active:scale-[0.97] transition-all min-h-[40px]"
                  >
                    Unlock! 🎉
                  </button>
                )}
                {!status && !canAfford && (
                  <p className="text-xs text-kk-text-muted">
                    Need {r.XP_required - childXP} more XP
                  </p>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
