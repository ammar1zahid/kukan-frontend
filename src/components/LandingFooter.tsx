import React from "react";
import Link from "next/link";
import Image from "next/image";

export default function LandingFooter() {
  return (
    <footer className="bg-white border-t border-kk-border mt-20">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <Image src="/logo.jpeg" alt="Kukan Kids" width={36} height={36} className="rounded-lg" />
              <span className="text-lg font-bold text-kk-primary">
                Kukan Kids
              </span>
            </Link>
            <p className="text-sm text-kk-text-muted leading-relaxed">
              AI-powered cognitive learning that makes education fun, safe, and
              personalised for every child.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-sm font-semibold text-kk-text-primary mb-3">
              Product
            </h4>
            <ul className="space-y-2 text-sm text-kk-text-secondary">
              <li>
                <Link href="/how-it-works" className="hover:text-kk-primary">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-kk-primary">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/safety" className="hover:text-kk-primary">
                  Safety & Privacy
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold text-kk-text-primary mb-3">
              Support
            </h4>
            <ul className="space-y-2 text-sm text-kk-text-secondary">
              <li>
                <span className="hover:text-kk-primary cursor-pointer">
                  Help Center
                </span>
              </li>
              <li>
                <span className="hover:text-kk-primary cursor-pointer">
                  Contact Us
                </span>
              </li>
              <li>
                <span className="hover:text-kk-primary cursor-pointer">
                  FAQs
                </span>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-sm font-semibold text-kk-text-primary mb-3">
              Legal
            </h4>
            <ul className="space-y-2 text-sm text-kk-text-secondary">
              <li>
                <span className="hover:text-kk-primary cursor-pointer">
                  Privacy Policy
                </span>
              </li>
              <li>
                <span className="hover:text-kk-primary cursor-pointer">
                  Terms of Service
                </span>
              </li>
              <li>
                <span className="hover:text-kk-primary cursor-pointer">
                  COPPA Compliance
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-kk-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-kk-text-muted">
            © {new Date().getFullYear()} Kukan Kids. All rights reserved.
          </p>
          <div className="flex gap-4 text-kk-text-muted">
            <span className="text-sm cursor-pointer hover:text-kk-primary">
              COPPA ✓
            </span>
            <span className="text-sm cursor-pointer hover:text-kk-primary">
              GDPR ✓
            </span>
            <span className="text-sm cursor-pointer hover:text-kk-primary">
              SOC2 ✓
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
