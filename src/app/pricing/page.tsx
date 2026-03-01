"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import LandingNav from "@/components/LandingNav";
import LandingFooter from "@/components/LandingFooter";
import type { SubscriptionTier } from "@/types";

const tiers: SubscriptionTier[] = [
  {
    id: "free",
    name: "Free Explorer",
    price: 0,
    period: "monthly",
    daily_task_limit: 3,
    ai_personalization: false,
    detailed_analytics: false,
    features: [
      "3 tasks per day",
      "Basic XP & levelling",
      "1 child profile",
      "Community badges",
      "Basic parent view",
    ],
  },
  {
    id: "basic",
    name: "Smart Learner",
    price: 9.99,
    period: "monthly",
    daily_task_limit: 10,
    ai_personalization: true,
    detailed_analytics: false,
    highlighted: true,
    features: [
      "10 tasks per day",
      "AI-adaptive difficulty",
      "Up to 3 child profiles",
      "Full Reward Vault",
      "Skill radar & analytics",
      "Screen time controls",
    ],
  },
  {
    id: "premium",
    name: "Genius Plan",
    price: 19.99,
    period: "monthly",
    daily_task_limit: 999,
    ai_personalization: true,
    detailed_analytics: true,
    features: [
      "Unlimited tasks",
      "AI-personalised learning path",
      "Up to 6 child profiles",
      "Priority new content",
      "Weekly PDF reports",
      "Detailed analytics & insights",
      "Real-world reward integration",
      "Dedicated support",
    ],
  },
];

const faqs = [
  {
    q: "Can I switch plans at any time?",
    a: "Yes! You can upgrade or downgrade at any time. Changes take effect at the start of your next billing cycle.",
  },
  {
    q: "Is there a free trial for paid plans?",
    a: "All paid plans come with a 14-day free trial. No credit card required to start.",
  },
  {
    q: "What happens to my child's data if I cancel?",
    a: "Your data is retained for 90 days after cancellation. You can export it at any time from settings.",
  },
  {
    q: "Do you offer family or school discounts?",
    a: "Yes! Contact us for school licensing and multi-family group discounts.",
  },
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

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
            Simple, Transparent <span className="text-kk-primary">Pricing</span>
          </h1>
          <p className="text-lg text-kk-text-secondary max-w-xl mx-auto mb-8">
            Start free. Upgrade when you&apos;re ready. Cancel anytime.
          </p>

          {/* Billing toggle */}
          <div className="inline-flex items-center gap-3 bg-white rounded-full p-1 border border-kk-border">
            <button
              onClick={() => setAnnual(false)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                !annual
                  ? "bg-kk-primary text-white shadow-md"
                  : "text-kk-text-secondary"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                annual
                  ? "bg-kk-primary text-white shadow-md"
                  : "text-kk-text-secondary"
              }`}
            >
              Yearly{" "}
              <span className="text-xs font-bold text-kk-success">
                Save 20%
              </span>
            </button>
          </div>
        </motion.div>
      </section>

      {/* Tier cards */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {tiers.map((tier, i) => {
            const displayPrice = annual
              ? (tier.price * 12 * 0.8).toFixed(2)
              : tier.price.toFixed(2);
            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative p-6 rounded-2xl bg-white border-2 transition-all ${
                  tier.highlighted
                    ? "border-kk-primary shadow-xl shadow-kk-primary/10 scale-[1.02]"
                    : "border-kk-border"
                }`}
              >
                {tier.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 text-xs font-bold rounded-full bg-kk-primary text-white">
                    Most Popular
                  </span>
                )}

                <h3 className="text-lg font-bold text-kk-text-primary mb-1">
                  {tier.name}
                </h3>

                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-3xl font-extrabold text-kk-text-primary">
                    ${displayPrice === "0.00" ? "0" : displayPrice}
                  </span>
                  {tier.price > 0 && (
                    <span className="text-sm text-kk-text-muted">
                      /{annual ? "year" : "month"}
                    </span>
                  )}
                </div>

                <ul className="space-y-2 mb-6">
                  {tier.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-sm text-kk-text-secondary"
                    >
                      <span className="text-kk-success mt-0.5">✓</span> {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/login"
                  className={`block text-center w-full py-3 rounded-xl font-semibold text-sm transition-all min-h-[44px] ${
                    tier.highlighted
                      ? "bg-kk-primary text-white hover:bg-kk-primary/90 shadow-md"
                      : "bg-kk-surface text-kk-text-primary border border-kk-border hover:border-kk-primary hover:text-kk-primary"
                  }`}
                >
                  {tier.price === 0 ? "Start Free" : "Start 14-Day Trial"}
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-white border-t border-kk-border py-16">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-kk-text-primary text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-2xl border border-kk-border p-4 hover:shadow-sm transition-shadow"
              >
                <summary className="cursor-pointer font-medium text-sm text-kk-text-primary list-none flex items-center justify-between">
                  {faq.q}
                  <span className="ml-2 text-kk-text-muted group-open:rotate-180 transition-transform">
                    ▼
                  </span>
                </summary>
                <p className="mt-3 text-sm text-kk-text-secondary leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}
