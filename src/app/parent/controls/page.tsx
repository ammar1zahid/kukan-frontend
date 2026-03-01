"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import ParentControls from "@/components/ParentControls";

export default function ParentControlsPage() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-kk-text-primary">Controls</h1>
        <p className="text-sm text-kk-text-secondary mt-0.5">
          Manage screen time, content filters, and reward approvals
        </p>
      </div>

      <ParentControls parentId={user.id} />
    </div>
  );
}
