import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "./brand-mark";

export function LegalShell({
  title,
  lastUpdated,
  children,
}: {
  title: string;
  lastUpdated: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5 sm:px-8 md:h-20">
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

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: {lastUpdated}
        </p>

        <div className="mt-8 space-y-7 rounded-3xl bg-white p-6 text-sm leading-7 text-slate-600 shadow-sm ring-1 ring-slate-200/70 sm:p-9">
          {children}
        </div>

        <p className="mt-8 text-xs text-slate-500">
          Jain Match · Jain matchmaking on WhatsApp &amp; online
        </p>
      </main>
    </div>
  );
}
