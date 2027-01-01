import type { Metadata } from "next";

import { BrandMark } from "@/components/site/brand-mark";

export const metadata: Metadata = {
  title: {
    absolute: "Jain Match — Coming Soon",
  },
  description:
    "Jain Match is a personal matchmaking service for Jain families and individuals. Our new website is coming soon.",
};

export default function ComingSoonPage() {
  return (
    <main className="relative flex min-h-[100dvh] flex-col overflow-hidden bg-white">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-[-14rem] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-emerald-100/80 blur-3xl" />
        <div className="absolute bottom-[-14rem] right-[-8rem] h-[26rem] w-[26rem] rounded-full bg-teal-100/70 blur-3xl" />
        <div className="absolute left-[-10rem] top-1/3 h-[18rem] w-[18rem] rounded-full bg-emerald-50 blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,118,110,0.06)_1px,transparent_1px)] opacity-60 [background-size:28px_28px]" />
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <BrandMark className="h-16 w-16 rounded-[1.4rem] shadow-lg shadow-emerald-900/10" />

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700 sm:text-sm">
          Jain Match
        </p>

        <h1 className="mt-5 text-5xl font-semibold tracking-tight text-slate-900 sm:text-6xl md:text-7xl">
          Coming <span className="text-emerald-700">Soon</span>
        </h1>

        <p className="mt-6 max-w-md text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
          A more personal way to find your Jain life partner. Our new
          website is on its way.
        </p>

        <div className="mt-10 flex items-center gap-3">
          <span className="h-px w-10 bg-emerald-200" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
            Jai Jinendra
          </span>
          <span className="h-px w-10 bg-emerald-200" aria-hidden="true" />
        </div>
      </div>

      <footer className="relative pb-8 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Jain Match
      </footer>
    </main>
  );
}
