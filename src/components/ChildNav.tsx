"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const avatarEmojis: Record<string, string> = {
  fox: "🦊",
  bunny: "🐰",
  bear: "🐻",
  panda: "🐼",
  cat: "🐱",
  owl: "🦉",
};

interface ChildNavProps {
  variant?: "bottom" | "sidebar";
}

export default function ChildNav({ variant = "bottom" }: ChildNavProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const avatar = avatarEmojis[user?.avatar || "fox"] || "🦊";

  const links = [
    { href: "/child", label: "Tasks", icon: "🎯", desc: "Today's challenges" },
    { href: "/child/fun", label: "Fun", icon: "🎪", desc: "Games & activities" },
    { href: "/child/skills", label: "Skills", icon: "🌳", desc: "Skill tree progress" },
    { href: "/child/collection", label: "Cards", icon: "🃏", desc: "Card collection" },
    { href: "/child/achievements", label: "Badges", icon: "🏅", desc: "Your achievements" },
    { href: "/child/rewards", label: "Rewards", icon: "🏆", desc: "Reward vault" },
    { href: "/child/avatar", label: "Me", icon: avatar, desc: "Profile & avatar" },
  ];

  // ── Sidebar variant (desktop) ──
  if (variant === "sidebar") {
    return (
      <div className="space-y-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                active
                  ? "bg-kk-primary/10 text-kk-primary shadow-sm"
                  : "text-kk-text-secondary hover:bg-kk-surface-alt hover:text-kk-text-primary"
              }`}
            >
              <span className="text-2xl">{link.icon}</span>
              <div>
                <p className={`text-sm font-semibold ${active ? "text-kk-primary" : ""}`}>
                  {link.label}
                </p>
                <p className="text-xs text-kk-text-muted">{link.desc}</p>
              </div>
              {active && (
                <div className="ml-auto w-1.5 h-6 rounded-full bg-kk-primary" />
              )}
            </Link>
          );
        })}
      </div>
    );
  }

  // ── Bottom nav variant (mobile) ──
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-kk-border shadow-lg safe-area-bottom">
      <div className="flex items-center justify-around max-w-2xl mx-auto py-1.5 px-1">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-0.5 min-w-[44px] min-h-[44px] justify-center rounded-xl px-1.5 py-1 transition-all ${
                active
                  ? "bg-kk-primary-light text-kk-primary scale-105"
                  : "text-kk-text-muted hover:text-kk-text-secondary"
              }`}
            >
              <span className="text-xl">{link.icon}</span>
              <span className="text-[9px] font-medium leading-tight">{link.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
