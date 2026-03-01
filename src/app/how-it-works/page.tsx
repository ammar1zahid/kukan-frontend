"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import LandingNav from "@/components/LandingNav";
import LandingFooter from "@/components/LandingFooter";

const steps = [
  {
    step: 1,
    icon: "👤",
    title: "Create a Parent Account",
    desc: "Sign up in under a minute. Add your child's profile with their age and interests — we handle the rest.",
  },
  {
    step: 2,
    icon: "🧠",
    title: "AI Generates Personalised Tasks",
    desc: "Our AI engine creates age-appropriate cognitive tasks that adapt in real time to your child's skill level.",
  },
  {
    step: 3,
    icon: "🎮",
    title: "Kids Play & Learn",
    desc: "Children complete fun interactive tasks — drag & drop, MCQ, memory games, timed challenges — earning XP along the way.",
  },
  {
    step: 4,
    icon: "📊",
    title: "Parents Track Progress",
    desc: "Real-time skill radar, XP timelines, completion rates, and smart insights — all in your parent dashboard.",
  },
  {
    step: 5,
    icon: "🏆",
    title: "Unlock Rewards Together",
    desc: "Kids spend earned XP on badges and real-world rewards (with your approval). Motivation stays sky-high!",
  },
];

const skills = [
  {
    name: "Logic",
    emoji: "🧩",
    color: "bg-indigo-100 text-indigo-700",
    examples: "Pattern matching, sequences, if-then reasoning",
  },
  {
    name: "Math",
    emoji: "🔢",
    color: "bg-blue-100 text-blue-700",
    examples: "Counting, addition, simple geometry",
  },
  {
    name: "Language",
    emoji: "📖",
    color: "bg-emerald-100 text-emerald-700",
    examples: "Vocabulary, sentence building, story prompts",
  },
  {
    name: "Memory",
    emoji: "🧠",
    color: "bg-purple-100 text-purple-700",
    examples: "Visual recall, sequence memory, auditory cues",
  },
  {
    name: "Creativity",
    emoji: "🎨",
    color: "bg-pink-100 text-pink-700",
    examples: "Drawing prompts, story creation, color mixing",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-kk-bg">
      <LandingNav />

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-extrabold text-kk-text-primary mb-4">
            How <span className="text-kk-primary">Kukan Kids</span> Works
          </h1>
          <p className="text-lg text-kk-text-secondary max-w-2xl mx-auto">
            Five simple steps from sign-up to seeing your child thrive.
          </p>
        </motion.div>
      </section>

      {/* Steps */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="space-y-8">
          {steps.map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex gap-5 items-start"
            >
              <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-kk-primary/10 flex items-center justify-center text-2xl">
                {s.icon}
              </div>
              <div>
                <p className="text-xs font-semibold text-kk-primary mb-1">
                  Step {s.step}
                </p>
                <h3 className="text-lg font-bold text-kk-text-primary mb-1">
                  {s.title}
                </h3>
                <p className="text-sm text-kk-text-secondary leading-relaxed">
                  {s.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5 Skill Pillars */}
      <section className="bg-white border-y border-kk-border py-16">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-kk-text-primary text-center mb-3">
            5 Core Skill Pillars
          </h2>
          <p className="text-kk-text-secondary text-center max-w-xl mx-auto mb-10">
            Every task maps to one of five cognitive development areas for
            balanced growth.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {skills.map((sk) => (
              <div
                key={sk.name}
                className="p-4 rounded-2xl border border-kk-border text-center hover:shadow-md transition-shadow"
              >
                <span className="text-3xl">{sk.emoji}</span>
                <h4 className="font-semibold text-sm text-kk-text-primary mt-2 mb-1">
                  {sk.name}
                </h4>
                <p className="text-xs text-kk-text-muted">{sk.examples}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center">
        <h2 className="text-2xl font-bold text-kk-text-primary mb-4">
          See It in Action
        </h2>
        <p className="text-kk-text-secondary mb-8 max-w-md mx-auto">
          Try for free — no credit card required. Your child can start learning
          within minutes.
        </p>
        <Link
          href="/login"
          className="inline-block px-8 py-3.5 text-base font-semibold rounded-2xl bg-kk-primary text-white hover:bg-kk-primary/90 shadow-lg transition-all"
        >
          Get Started Free →
        </Link>
      </section>

      <LandingFooter />
    </div>
  );
}
