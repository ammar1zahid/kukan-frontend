"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { FiLogOut } from "react-icons/fi";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-kk-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-kk-bg">
      <header className="bg-white border-b border-kk-border px-6 py-3 flex items-center justify-between sticky top-0 z-50">
        <div>
          <div className="flex items-center gap-2.5">
            <Image src="/logo.jpeg" alt="Kukan Kids" width={32} height={32} className="rounded-lg" />
            <div>
              <h1 className="text-lg font-bold text-kk-primary">Kukan Kids Admin</h1>
              <p className="text-xs text-kk-text-muted">Content Management</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            window.location.href = "/login";
          }}
          className="flex items-center gap-2 px-3 py-2 text-sm text-kk-text-muted hover:text-kk-danger transition-colors"
        >
          <FiLogOut size={16} /> Logout
        </button>
      </header>
      <main className="max-w-4xl mx-auto p-6">{children}</main>
    </div>
  );
}
