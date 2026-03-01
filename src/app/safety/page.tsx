"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import LandingNav from "@/components/LandingNav";
import LandingFooter from "@/components/LandingFooter";

const safetyFeatures = [
  {
    icon: "🔒",
    title: "End-to-End Encryption",
    desc: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). We treat your child's data like our own.",
  },
  {
    icon: "🚫",
    title: "No Ads, Ever",
    desc: "Kukan Kids is 100% ad-free. We'll never show ads or sell data. Revenue comes only from subscriptions.",
  },
  {
    icon: "💬",
    title: "No Open Chat",
    desc: "Children cannot send or receive messages from strangers. There is no social chat feature at all.",
  },
  {
    icon: "👨‍👩‍👧",
    title: "Full Parental Controls",
    desc: "Parents set screen time limits, approve rewards, filter content categories, and monitor every activity.",
  },
  {
    icon: "📋",
    title: "COPPA Compliant",
    desc: "We comply with the Children's Online Privacy Protection Act. Verifiable parental consent is required for all data collection.",
  },
  {
    icon: "🇪🇺",
    title: "GDPR Compliant",
    desc: "Full compliance with General Data Protection Regulation. Request data export or deletion at any time.",
  },
  {
    icon: "🛡️",
    title: "SOC 2 Type II",
    desc: "Our infrastructure meets SOC 2 Type II security standards, audited by independent third parties annually.",
  },
  {
    icon: "🤖",
    title: "AI Safety Guardrails",
    desc: "AI-generated content passes through multi-layer safety filters before reaching any child. Human review of flagged content.",
  },
];

const principles = [
  "We collect only the minimum data needed to deliver the service.",
  "Children's data is never used for advertising or sold to third parties.",
  "Parents can view, export, or delete their child's data at any time.",
  "All AI tasks are reviewed for age-appropriateness before deployment.",
  "We perform regular security audits and penetration testing.",
  "Our team includes child psychology and education experts.",
];

export default function SafetyPage() {
  return (
    <div className="min-h-screen bg-kk-bg">
      <LandingNav />

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="inline-block px-4 py-1.5 text-xs font-semibold rounded-full bg-kk-success/10 text-kk-success mb-4">
            Your trust is everything
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-kk-text-primary mb-4">
            Safety &{" "}
            <span className="text-kk-primary">Privacy First</span>
          </h1>
          <p className="text-lg text-kk-text-secondary max-w-2xl mx-auto">
            Kukan Kids is built from the ground up with child safety at its
            core. Here&apos;s exactly how we protect your family.
          </p>
        </motion.div>
      </section>

      {/* Features grid */}
      <section className="max-w-5xl mx-auto px-6 pb-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {safetyFeatures.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="p-5 rounded-2xl bg-white border border-kk-border hover:shadow-md transition-shadow"
            >
              <span className="text-3xl mb-3 block">{f.icon}</span>
              <h3 className="font-semibold text-sm text-kk-text-primary mb-1">
                {f.title}
              </h3>
              <p className="text-xs text-kk-text-secondary leading-relaxed">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Principles */}
      <section className="bg-white border-y border-kk-border py-16">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-kk-text-primary text-center mb-8">
            Our Safety Principles
          </h2>
          <ul className="space-y-4">
            {principles.map((p, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3"
              >
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-kk-success/10 text-kk-success flex items-center justify-center text-sm font-bold">
                  ✓
                </span>
                <span className="text-sm text-kk-text-secondary leading-relaxed">
                  {p}
                </span>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* Certifications banner */}
      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-kk-text-primary mb-6">
          Trusted & Certified
        </h2>
        <div className="flex flex-wrap justify-center gap-6">
          {["COPPA", "GDPR", "SOC 2", "kidSAFE", "PRIVO"].map((badge) => (
            <div
              key={badge}
              className="px-6 py-3 rounded-xl bg-white border border-kk-border text-sm font-semibold text-kk-text-primary"
            >
              {badge} ✓
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-6 pb-20 text-center">
        <h2 className="text-2xl font-bold text-kk-text-primary mb-3">
          Have Questions About Safety?
        </h2>
        <p className="text-kk-text-secondary mb-6">
          We&apos;re happy to answer any concerns. Your child&apos;s safety is our
          top priority.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/login"
            className="px-8 py-3 rounded-2xl bg-kk-primary text-white font-semibold text-sm hover:bg-kk-primary/90 transition-all"
          >
            Get Started Safely →
          </Link>
          <span className="px-8 py-3 rounded-2xl bg-white text-kk-text-primary font-semibold text-sm border border-kk-border cursor-pointer hover:border-kk-primary hover:text-kk-primary transition-all">
            Contact Our Safety Team
          </span>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}
