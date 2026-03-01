"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { login } from "@/services/api";

const quickLogins = [
  { label: "🧒 Ayaan (Child)", email: "Ayaan", password: "demo123", role: "child" },
  // { label: "👩 Sara (Parent)", email: "parent1@example.com", password: "demo123", role: "parent" },
  // { label: "🛠️ Admin", email: "admin@kukankids.com", password: "admin123", role: "admin" },
];

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);
      if (!user) {
        setError("Invalid credentials. Try the quick-login buttons below.");
        setLoading(false);
        return;
      }
      setUser(user);
      if (user.role === "child") router.push("/child");
      else if (user.role === "parent") router.push("/parent");
      else if (user.role === "admin") router.push("/admin");
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  async function handleQuickLogin(email: string, password: string) {
    setLoading(true);
    setError("");
    const user = await login(email, password);
    if (user) {
      setUser(user);
      if (user.role === "child") router.push("/child");
      else if (user.role === "parent") router.push("/parent");
      else if (user.role === "admin") router.push("/admin");
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-kk-primary-light via-kk-bg to-kk-secondary-light p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="mb-3 inline-block"
          >
            <Image src="/logo.jpeg" alt="Kukan Kids" width={80} height={80} className="rounded-2xl shadow-md mx-auto" />
          </motion.div>
          <h1 className="text-3xl font-bold text-kk-text-primary">
            Kukan Kids
          </h1>
          <p className="text-kk-text-secondary mt-1">
            AI Cognitive Learning Platform
          </p>
        </div>

        {/* Login form */}
        <div className="bg-white rounded-3xl shadow-lg p-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                Email or Name
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="parent1@example.com"
                className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="demo123"
                className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
              />
            </div>

            {error && (
              <p className="text-sm text-kk-danger text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-kk-primary text-white font-semibold text-base hover:bg-kk-primary/90 disabled:opacity-50 transition-all min-h-[48px]"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>

          {/* Quick login */}
          <div className="mt-6 pt-5 border-t border-kk-border">
            <p className="text-xs text-kk-text-muted text-center mb-3">
              Quick Demo Login
            </p>
            <div className="space-y-2">
              {quickLogins.map((q) => (
                <button
                  key={q.email}
                  onClick={() => handleQuickLogin(q.email, q.password)}
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-kk-surface-alt text-sm font-medium text-kk-text-primary hover:bg-kk-border transition-all min-h-[44px] text-left"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-kk-text-muted mt-6">
          This is a frontend demo. No real authentication.
        </p>
      </motion.div>
    </div>
  );
}
