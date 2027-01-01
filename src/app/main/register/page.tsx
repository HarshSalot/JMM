import type { Metadata } from "next";
import Link from "next/link";

import { Wordmark } from "@/components/site/brand-mark";
import {
  ArrowRightIcon,
  CheckIcon,
  WhatsAppIcon,
} from "@/components/site/icons";
import { contactLinks, siteConfig } from "@/content/site-config";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Register with Jain Match on WhatsApp and get approved within 24 hours. Our online registration form is coming soon.",
  alternates: {
    canonical: "/main/register",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function RegisterPage() {
  const { registerPage } = siteConfig;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8 md:h-20">
          <Link href="/main" aria-label="Jain Match — home">
            <Wordmark />
          </Link>

          <Link
            href="/main"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            ← Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-5 py-14 sm:px-8 sm:py-20">
        <div className="overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-emerald-900/5 ring-1 ring-slate-200/70">
          <div className="relative overflow-hidden bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 px-6 py-9 text-white sm:px-10 sm:py-11">
            <div
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-400/10 blur-2xl"
              aria-hidden="true"
            />

            <p className="relative inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-emerald-50 ring-1 ring-white/15">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              {registerPage.badge}
            </p>

            <h1 className="relative mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
              {registerPage.title}
            </h1>
            <p className="relative mt-4 max-w-xl text-sm leading-7 text-emerald-50/90 sm:text-base">
              {registerPage.description}
            </p>
          </div>

          <div className="px-6 py-8 sm:px-10 sm:py-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
              Register on WhatsApp in three steps
            </p>

            <ol className="mt-4 space-y-3">
              {registerPage.steps.map((step) => (
                <li
                  key={step}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 text-sm leading-6 text-slate-700"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={contactLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-800 sm:text-base"
              >
                <WhatsAppIcon className="h-5 w-5" />
                {registerPage.cta}
              </a>

              <Link
                href="/main"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                Back to home
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <p className="mt-5 text-xs leading-5 text-slate-500">
              {registerPage.note}
            </p>
          </div>
        </div>
      </main>

      <footer className="pb-8 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Jain Match
      </footer>
    </div>
  );
}
