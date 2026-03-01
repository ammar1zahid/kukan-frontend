"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { FiHome, FiBarChart2, FiGift, FiSettings, FiSliders, FiLogOut } from "react-icons/fi";

export default function ParentSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const links = [
    { href: "/parent", label: "Dashboard", Icon: FiHome },
    { href: "/parent/analytics", label: "Analytics", Icon: FiBarChart2 },
    { href: "/parent/rewards", label: "Rewards", Icon: FiGift },
    { href: "/parent/controls", label: "Controls", Icon: FiSliders },
    { href: "/parent/settings", label: "Settings", Icon: FiSettings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-kk-border min-h-screen p-6">
      <div className="mb-8">
        <div className="flex items-center gap-2.5 mb-1">
          <Image src="/logo.jpeg" alt="Kukan Kids" width={36} height={36} className="rounded-lg" />
          <h1 className="text-xl font-bold text-kk-primary">Kukan Kids</h1>
        </div>
        <p className="text-sm text-kk-text-muted">Parent Dashboard</p>
      </div>

      <nav className="flex-1 space-y-1">
        {links.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                active
                  ? "bg-kk-primary text-white shadow-md"
                  : "text-kk-text-secondary hover:bg-kk-surface-alt"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-kk-border">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-9 h-9 rounded-full bg-kk-primary-light flex items-center justify-center text-kk-primary font-bold">
            {user?.name?.[0] || "P"}
          </div>
          <div>
            <p className="text-sm font-medium">{user?.name || "Parent"}</p>
            <p className="text-xs text-kk-text-muted">{user?.email || ""}</p>
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-kk-danger rounded-lg hover:bg-red-50 transition-colors"
        >
          <FiLogOut size={16} />
          Log out
        </button>
      </div>
    </aside>
  );
}
