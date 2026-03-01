"use client";

import React, { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import ParentSidebar from "@/components/ParentSidebar";
import ParentMobileNav from "@/components/ParentMobileNav";

export default function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "parent")) {
      router.replace("/login");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user || user.role !== "parent") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-kk-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-kk-bg flex">
      {/* Desktop sidebar */}
      <ParentSidebar />

      {/* Mobile nav */}
      <ParentMobileNav />

      {/* Main content */}
      <main className="flex-1 md:p-8 p-4 pb-24 md:pb-8 mt-[52px] md:mt-0">
        <div className="max-w-5xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
