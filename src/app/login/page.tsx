"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { login, childLogin, register } from "@/services/api";

type LoginMode = "parent" | "child" | "register";

const quickLogins = [
  { label: "👩 Sara (Parent)", email: "parent1@example.com", password: "demo123", role: "parent" as const },
  { label: "🧒 Ayaan (Child)", childName: "Ayaan", parentEmail: "parent1@example.com", password: "demo123", role: "child" as const },
  { label: "🛠️ Admin", email: "admin@kukankids.com", password: "admin123", role: "admin" as const },
];

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [mode, setMode] = useState<LoginMode>("parent");
  // Parent / Admin fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Child fields
  const [childName, setChildName] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [parentPassword, setParentPassword] = useState("");
  // Register fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function routeUser(user: { role: string }) {
    if (user.role === "child") router.push("/child");
    else if (user.role === "parent") router.push("/parent");
    else if (user.role === "admin") router.push("/admin");
  }

  async function handleParentLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      if (!user) {
        setError("Invalid credentials. Please check your email and password.");
        setLoading(false);
        return;
      }
      setUser(user);
      routeUser(user);
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  async function handleChildLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await childLogin(childName, parentEmail, parentPassword);
      if (!user) {
        setError("Invalid credentials. Check child name and parent details.");
        setLoading(false);
        return;
      }
      setUser(user);
      routeUser(user);
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(regName, regEmail, regPassword);
      if (!user) {
        setError("Registration failed. Email may already be in use.");
        setLoading(false);
        return;
      }
      setUser(user);
      routeUser(user);
    } catch {
      setError("Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  async function handleQuickLogin(q: typeof quickLogins[number]) {
    setLoading(true);
    setError("");
    try {
      let user;
      if (q.role === "child" && "childName" in q) {
        user = await childLogin(q.childName!, q.parentEmail!, q.password);
      } else {
        user = await login(q.email!, q.password);
      }
      if (user) {
        setUser(user);
        routeUser(user);
      } else {
        setError("Quick login failed. Make sure the backend is seeded.");
      }
    } catch {
      setError("Backend unreachable. Make sure the server is running.");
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
          {/* Mode tabs */}
          <div className="flex gap-1 mb-5 bg-kk-surface-alt rounded-xl p-1">
            {([
              { key: "parent" as const, label: "Parent / Admin" },
              { key: "child" as const, label: "Child" },
              { key: "register" as const, label: "Register" },
            ]).map((tab) => (
              <button
                key={tab.key}
                onClick={() => { setMode(tab.key); setError(""); }}
                className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                  mode === tab.key
                    ? "bg-kk-primary text-white shadow-sm"
                    : "text-kk-text-muted hover:text-kk-text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Parent / Admin login */}
          {mode === "parent" && (
            <form onSubmit={handleParentLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                  Email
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
                  placeholder="••••••"
                  className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
                />
              </div>
              {error && <p className="text-sm text-kk-danger text-center">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-kk-primary text-white font-semibold text-base hover:bg-kk-primary/90 disabled:opacity-50 transition-all min-h-[48px]"
              >
                {loading ? "Logging in..." : "Log In"}
              </button>
            </form>
          )}

          {/* Child login */}
          {mode === "child" && (
            <form onSubmit={handleChildLogin} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                  Child Name
                </label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="Ayaan"
                  className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                  Parent Email
                </label>
                <input
                  type="text"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="parent1@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                  Parent Password
                </label>
                <input
                  type="password"
                  value={parentPassword}
                  onChange={(e) => setParentPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
                />
              </div>
              {error && <p className="text-sm text-kk-danger text-center">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-kk-secondary text-white font-semibold text-base hover:bg-kk-secondary/90 disabled:opacity-50 transition-all min-h-[48px]"
              >
                {loading ? "Logging in..." : "Child Log In"}
              </button>
            </form>
          )}

          {/* Register */}
          {mode === "register" && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-kk-text-secondary block mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-4 py-3 rounded-xl border border-kk-border bg-kk-bg text-sm focus:outline-none focus:ring-2 focus:ring-kk-primary/30 focus:border-kk-primary"
                />
              </div>
              {error && <p className="text-sm text-kk-danger text-center">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-kk-success text-white font-semibold text-base hover:bg-kk-success/90 disabled:opacity-50 transition-all min-h-[48px]"
              >
                {loading ? "Creating account..." : "Create Parent Account"}
              </button>
            </form>
          )}

          {/* Quick login */}
          <div className="mt-6 pt-5 border-t border-kk-border">
            <p className="text-xs text-kk-text-muted text-center mb-3">
              Quick Demo Login (requires seeded backend)
            </p>
            <div className="space-y-2">
              {quickLogins.map((q) => (
                <button
                  key={q.label}
                  onClick={() => handleQuickLogin(q)}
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
          Connected to backend at {process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api"}
        </p>
      </motion.div>
    </div>
  );
}
