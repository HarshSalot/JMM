import { siteConfig } from "@/content/site-config";

import { ShieldCheckIcon } from "./icons";

export function Disclaimer() {
  const { disclaimer } = siteConfig;

  return (
    <section
      aria-labelledby="trust-disclaimer-title"
      className="border-t border-emerald-100 bg-emerald-50/70 py-12 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-100">
            <ShieldCheckIcon className="h-5 w-5" />
          </span>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
              {disclaimer.eyebrow}
            </p>
            <h2
              id="trust-disclaimer-title"
              className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl"
            >
              {disclaimer.title}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
              {disclaimer.body}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
