"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import RewardVault from "@/components/RewardVault";

export default function ChildRewardsPage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl lg:text-2xl font-bold text-kk-text-primary flex items-center gap-2">
            🏆 Reward Vault
          </h2>
          <p className="text-sm lg:text-base text-kk-text-muted mt-0.5">
            You have <b className="text-kk-primary">{user.xp || 0} XP</b> to
            spend!
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-kk-primary/10 text-sm font-bold text-kk-primary self-start">
          ⭐ {user.xp || 0} XP available
        </div>
      </div>

      <RewardVault childId={user.id} childXP={user.xp || 0} />
    </div>
  );
}
