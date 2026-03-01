"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import ChildNav from "@/components/ChildNav";
import DailyGreeting from "@/components/DailyGreeting";
import { BuddyProvider } from "@/context/BuddyContext";
import BuddyCompanion from "@/components/fun/BuddyCompanion";

const avatarEmojis: Record<string, string> = {
  fox: "🦊", bunny: "🐰", bear: "🐻", panda: "🐼", cat: "🐱", owl: "🦉",
};

export default function ChildLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [showGreeting, setShowGreeting] = useState(() => {
    if (typeof window === "undefined") return false;
    if (!user || user.role !== "child") return false;
    const key = `kk_greeted_${user.id}_${new Date().toDateString()}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "child")) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  const dismissGreeting = useCallback(() => setShowGreeting(false), []);

  if (isLoading || !user || user.role !== "child") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-kk-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const avatar = avatarEmojis[user.avatar || "fox"] || "🦊";
  const streak = user.streak_days || 0;

  return (
    <BuddyProvider>
    <div className="min-h-screen bg-kk-bg">
      {/* AI Daily Greeting */}
      {showGreeting && (
        <DailyGreeting child={user} onDismiss={dismissGreeting} />
      )}

      {/* ── Desktop layout: sidebar + content ── */}
      <div className="flex">
        {/* Desktop sidebar — hidden on mobile */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-kk-border z-40">
          {/* Brand + profile */}
          <div className="p-6 border-b border-kk-border">
            <div className="flex items-center gap-2 mb-5">
              <Image src="/logo.jpeg" alt="Kukan Kids" width={32} height={32} className="rounded-lg" />
              <span className="text-base font-bold text-kk-primary">Kukan Kids</span>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-kk-primary to-kk-secondary flex items-center justify-center text-2xl shadow-md">
                {avatar}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-kk-text-primary truncate">
                  {user.name}
                </h2>
                <p className="text-xs text-kk-text-muted">
                  Level {user.level || 1} Explorer
                </p>
              </div>
            </div>
            {/* Desktop stats row */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="py-2 px-1 rounded-xl bg-kk-primary/10">
                <p className="text-sm font-bold text-kk-primary">{user.xp || 0}</p>
                <p className="text-[10px] text-kk-text-muted">XP</p>
              </div>
              <div className="py-2 px-1 rounded-xl bg-kk-secondary/10">
                <p className="text-sm font-bold text-kk-secondary">Lv {user.level || 1}</p>
                <p className="text-[10px] text-kk-text-muted">Level</p>
              </div>
              <div className="py-2 px-1 rounded-xl bg-orange-50">
                <p className="text-sm font-bold text-orange-500">🔥{streak}</p>
                <p className="text-[10px] text-kk-text-muted">Streak</p>
              </div>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="flex-1 p-4 overflow-y-auto scrollbar-hide">
            <ChildNav variant="sidebar" />
          </nav>

          {/* Exit button */}
          <div className="p-4 border-t border-kk-border">
            <button
              onClick={() => { logout(); window.location.href = "/login"; }}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-kk-text-muted hover:text-kk-danger hover:bg-red-50 transition-colors"
            >
              <span>🚪</span> Log Out
            </button>
          </div>
        </aside>

        {/* Main content area */}
        <div className="flex-1 lg:ml-64 xl:ml-72 pb-24 lg:pb-8">
          {/* ── Mobile header — hidden on desktop ── */}
          <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-kk-border px-4 py-3 lg:hidden">
            <div className="flex items-center justify-between max-w-2xl mx-auto">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kk-primary to-kk-secondary flex items-center justify-center text-xl shadow-sm">
                  {avatar}
                </div>
                <div>
                  <h1 className="text-base font-bold text-kk-text-primary">
                    Hey {user.name}! 👋
                  </h1>
                  <p className="text-xs text-kk-text-muted">
                    Level {user.level} • {user.xp} XP{streak > 0 ? ` • 🔥${streak}` : ""}
                  </p>
                </div>
              </div>
              <button
                onClick={() => { logout(); window.location.href = "/login"; }}
                className="text-xs text-kk-text-muted hover:text-kk-danger px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
              >
                Exit
              </button>
            </div>
          </header>

          {/* ── Desktop header ── */}
          <header className="hidden lg:block sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-kk-border">
            <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-kk-text-primary">
                  Hey {user.name}! 👋
                </h1>
                <p className="text-sm text-kk-text-muted">
                  Ready for today&apos;s learning adventure?
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-kk-primary/10 text-sm font-semibold text-kk-primary">
                  ⭐ {user.xp || 0} XP
                </div>
                {streak > 0 && (
                  <div className="flex items-center gap-1 px-3 py-2 rounded-full bg-orange-50 text-sm font-semibold text-orange-500">
                    🔥 {streak} day streak
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Page content */}
          <main className="max-w-6xl mx-auto px-4 lg:px-8 py-6 lg:py-8">
            {children}
          </main>
        </div>
      </div>

      {/* ── Mobile bottom nav — hidden on desktop ── */}
      <div className="lg:hidden">
        <ChildNav variant="bottom" />
      </div>

      {/* ── Floating Buddy Companion ── */}
      <BuddyCompanion />
    </div>
    </BuddyProvider>
  );
}
