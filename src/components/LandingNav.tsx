"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/safety", label: "Safety" },
];

export default function LandingNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur bg-white/80 border-b border-kk-border">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <Image src="/logo.jpeg" alt="Kukan Kids" width={40} height={40} className="rounded-lg group-hover:scale-105 transition-transform" />
          <span className="text-xl font-bold text-kk-primary group-hover:scale-105 transition-transform">
            Kukan Kids
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-kk-text-secondary hover:text-kk-primary transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-medium text-kk-text-secondary hover:text-kk-primary transition-colors"
          >
            Log In
          </Link>
          <Link
            href="/login"
            className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-kk-primary text-white hover:bg-kk-primary/90 shadow-md transition-all active:scale-[0.97]"
          >
            Get Started Free
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg hover:bg-kk-surface-alt"
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6 text-kk-text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {open ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-kk-border bg-white"
          >
            <div className="px-6 py-4 space-y-3">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block text-sm font-medium text-kk-text-secondary hover:text-kk-primary"
                >
                  {l.label}
                </Link>
              ))}
              <hr className="border-kk-border" />
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block text-sm font-medium text-kk-primary"
              >
                Log In
              </Link>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="block text-center px-5 py-2.5 text-sm font-semibold rounded-xl bg-kk-primary text-white"
              >
                Get Started Free
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
