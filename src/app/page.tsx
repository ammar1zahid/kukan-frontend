"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import LandingNav from "@/components/LandingNav";
import LandingFooter from "@/components/LandingFooter";

const features = [
  {
    icon: "🧠",
    title: "AI-Powered Tasks",
    desc: "Smart tasks that adapt difficulty based on your child's skill level and learning speed.",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: "🎮",
    title: "Gamified Learning",
    desc: "XP rewards, level-ups, streaks, and achievement badges keep children motivated every day.",
    color: "bg-pink-50 text-pink-600",
  },
  {
    icon: "📊",
    title: "Parent Dashboard",
    desc: "Real-time analytics with skill radar, XP graphs, and actionable insights for every child.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: "🛡️",
    title: "Child-Safe Design",
    desc: "COPPA & GDPR compliant. No ads, no open chat, full parental controls over content & screen time.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: "🎨",
    title: "Creative & Cognitive",
    desc: "Five skill pillars — Logic, Math, Language, Memory, Creativity — for balanced brain development.",
    color: "bg-purple-50 text-purple-600",
  },
  {
    icon: "🏆",
    title: "Reward Vault",
    desc: "Unlock digital badges, avatar items, and parent-approved real-world rewards with earned XP.",
    color: "bg-cyan-50 text-cyan-600",
  },
];

const stats = [
  { value: "5", label: "Skill Pillars" },
  { value: "50+", label: "AI Tasks" },
  { value: "99.9%", label: "Uptime" },
  { value: "100%", label: "Child-Safe" },
];

const testimonials = [
  {
    name: "Sarah M.",
    role: "Parent of 2",
    text: "My kids love the daily tasks! The XP system keeps them so motivated, and I love tracking their progress.",
    avatar: "👩",
  },
  {
    name: "James R.",
    role: "Father",
    text: "Finally, screen time I feel good about. The skill radar shows me exactly where my son excels.",
    avatar: "👨",
  },
  {
    name: "Priya K.",
    role: "Mother",
    text: "The AI adapts perfectly to my daughter's level. She's gone from struggling with patterns to acing them!",
    avatar: "👩‍🦱",
  },
];

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  // Authenticated users get redirected to their dashboard
  useEffect(() => {
    if (isLoading) return;
    if (user) {
      if (user.role === "child") router.replace("/child");
      else if (user.role === "parent") router.replace("/parent");
      else if (user.role === "admin") router.replace("/admin");
    }
  }, [user, isLoading, router]);

  // Show landing page for unauthenticated users
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-kk-bg">
        <div className="text-center animate-float">
          <Image src="/logo.jpeg" alt="Kukan Kids" width={80} height={80} className="rounded-2xl mx-auto mb-4 shadow-md" />
          <h1 className="text-3xl font-bold text-kk-primary">Kukan Kids</h1>
          <p className="text-kk-text-secondary mt-2">Loading…</p>
        </div>
      </div>
    );
  }

  if (user) return null; // Will redirect

  return (
    <div className="min-h-screen bg-kk-bg">
      <LandingNav />

      {/* ── Hero ───────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 text-xs font-semibold rounded-full bg-kk-primary/10 text-kk-primary mb-6">
              AI-Powered Learning for Ages 4–12
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold text-kk-text-primary leading-tight mb-6">
              Where{" "}
              <span className="text-kk-primary">Learning Feels</span>
              <br />
              Like{" "}
              <span className="text-kk-secondary">Playing</span>
            </h1>
            <p className="text-lg md:text-xl text-kk-text-secondary max-w-2xl mx-auto mb-8 leading-relaxed">
              Kukan Kids uses AI to create personalised cognitive tasks that
              adapt to every child&apos;s unique learning pace — making
              education fun, safe, and measurably effective.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/login"
                className="px-8 py-3.5 text-base font-semibold rounded-2xl bg-kk-primary text-white hover:bg-kk-primary/90 shadow-lg shadow-kk-primary/25 transition-all active:scale-[0.97] min-h-[48px]"
              >
                Start Free Trial →
              </Link>
              <Link
                href="/how-it-works"
                className="px-8 py-3.5 text-base font-semibold rounded-2xl bg-white text-kk-text-primary border border-kk-border hover:border-kk-primary hover:text-kk-primary transition-all min-h-[48px]"
              >
                See How It Works
              </Link>
            </div>
          </motion.div>

          {/* Floating illustrations */}
          <div className="mt-16 flex justify-center gap-8 text-6xl">
            <motion.span
              animate={{ y: [-5, 5, -5] }}
              transition={{ repeat: Infinity, duration: 3 }}
            >
              🧩
            </motion.span>
            <motion.span
              animate={{ y: [5, -5, 5] }}
              transition={{ repeat: Infinity, duration: 3.5 }}
            >
              🎯
            </motion.span>
            <motion.span
              animate={{ y: [-5, 5, -5] }}
              transition={{ repeat: Infinity, duration: 2.8 }}
            >
              ⭐
            </motion.span>
            <motion.span
              animate={{ y: [5, -5, 5] }}
              transition={{ repeat: Infinity, duration: 3.2 }}
            >
              🏆
            </motion.span>
          </div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────── */}
      <section className="py-10 bg-white border-y border-kk-border">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-extrabold text-kk-primary">
                {s.value}
              </p>
              <p className="text-sm text-kk-text-muted mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-kk-text-primary mb-3">
            Everything Your Child Needs to Thrive
          </h2>
          <p className="text-kk-text-secondary max-w-xl mx-auto">
            Built by educators and engineers for the cognitive
            development sweet-spot — ages 4 to 12.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="p-6 rounded-2xl bg-white border border-kk-border hover:shadow-lg transition-shadow"
            >
              <div
                className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${f.color} text-2xl mb-4`}
              >
                {f.icon}
              </div>
              <h3 className="font-semibold text-kk-text-primary mb-2">
                {f.title}
              </h3>
              <p className="text-sm text-kk-text-secondary leading-relaxed">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Testimonials ───────────────────────────────── */}
      <section className="bg-white py-20 border-t border-kk-border">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-kk-text-primary text-center mb-12">
            Loved by Parents Everywhere
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="p-6 rounded-2xl bg-kk-surface border border-kk-border"
              >
                <p className="text-sm text-kk-text-secondary leading-relaxed mb-4">
                  &ldquo;{t.text}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{t.avatar}</span>
                  <div>
                    <p className="text-sm font-semibold text-kk-text-primary">
                      {t.name}
                    </p>
                    <p className="text-xs text-kk-text-muted">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────── */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-kk-text-primary mb-4">
          Ready to Make Learning an Adventure?
        </h2>
        <p className="text-kk-text-secondary max-w-lg mx-auto mb-8">
          Join thousands of families using Kukan Kids. Start with a free plan —
          no credit card needed.
        </p>
        <Link
          href="/login"
          className="inline-block px-10 py-4 text-base font-semibold rounded-2xl bg-kk-primary text-white hover:bg-kk-primary/90 shadow-lg shadow-kk-primary/25 transition-all active:scale-[0.97]"
        >
          Get Started Free →
        </Link>
      </section>

      <LandingFooter />
    </div>
  );
}
