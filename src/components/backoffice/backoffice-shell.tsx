import Link from "next/link";
import type { ReactNode } from "react";

import { BrandMark } from "@/components/site/brand-mark";

import { ArrowRightIcon } from "@/components/site/icons";

type BackofficeShellProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** Hide the "Back to Dashboard" button on the dashboard itself. */
  home?: boolean;
  children: ReactNode;
};

export function BackofficeShell({
  title,
  description,
  actions,
  home = false,
  children,
}: BackofficeShellProps) {
  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link
            href="/backoffice"
            aria-label="Jain Match — backoffice home"
            className="flex min-w-0 items-center gap-2.5"
          >
            <BrandMark className="h-9 w-9" />
            <span className="hidden text-base font-semibold tracking-tight text-slate-900 sm:inline">
              Jain Match
            </span>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-emerald-700 ring-1 ring-emerald-100">
              Backoffice
            </span>
          </Link>

          {!home && (
            <Link
              href="/backoffice"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <ArrowRightIcon className="h-4 w-4 rotate-180" />
              Back to Dashboard
            </Link>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            {description && (
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600">
                {description}
              </p>
            )}
          </div>

          {actions && (
            <div className="flex flex-wrap items-center gap-3">
              {actions}
            </div>
          )}
        </div>

        <div className="mt-6 space-y-6">{children}</div>
      </div>
    </main>
  );
}
