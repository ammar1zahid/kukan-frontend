"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { FiHome, FiBarChart2, FiGift, FiSliders, FiSettings, FiLogOut } from "react-icons/fi";

export default function ParentMobileNav() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const links = [
    { href: "/parent", label: "Home", Icon: FiHome },
    { href: "/parent/analytics", label: "Stats", Icon: FiBarChart2 },
    { href: "/parent/rewards", label: "Rewards", Icon: FiGift },
    { href: "/parent/controls", label: "Controls", Icon: FiSliders },
    { href: "/parent/settings", label: "Settings", Icon: FiSettings },
  ];

  return (
    <>
      {/* Top bar */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-kk-border sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Image src="/logo.jpeg" alt="Kukan Kids" width={32} height={32} className="rounded-lg" />
          <h1 className="text-lg font-bold text-kk-primary">Kukan Kids</h1>
        </div>
        <button
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
          className="p-2 text-kk-text-muted hover:text-kk-danger"
          aria-label="Log out"
        >
          <FiLogOut size={20} />
        </button>
      </header>

      {/* Bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-kk-border">
        <div className="flex items-center justify-around py-2">
          {links.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center gap-0.5 min-w-[56px] min-h-[44px] justify-center transition-colors ${
                  active ? "text-kk-primary" : "text-kk-text-muted"
                }`}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
