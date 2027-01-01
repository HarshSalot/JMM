import Link from "next/link";

import { contactLinks, siteConfig } from "@/content/site-config";

import {
  ArrowRightIcon,
  CheckIcon,
  LockIcon,
  WhatsAppIcon,
} from "./icons";

export function Hero() {
  const { hero } = siteConfig;

  return (
    <section className="relative overflow-hidden bg-white">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <div className="absolute -top-32 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-emerald-100/70 blur-3xl" />
        <div className="absolute bottom-[-12rem] left-[-8rem] h-[24rem] w-[24rem] rounded-full bg-teal-100/60 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 lg:pb-28 lg:pt-24">
        <div className="animate-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {hero.eyebrow}
          </p>

          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]">
            {hero.titleLead}{" "}
            <span className="relative inline-block whitespace-nowrap text-emerald-700">
              {hero.titleAccent}
              <svg
                viewBox="0 0 240 12"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-emerald-300/80"
              >
                <path
                  d="M3 9C60 3 150 2 237 6"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
            {hero.description}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/main/register"
              className="inline-flex items-center justify-center gap-2.5 rounded-full bg-emerald-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-800 hover:shadow-emerald-800/25 sm:text-base"
            >
              {hero.primaryCta}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>

            <a
              href={contactLinks.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-emerald-300 hover:bg-emerald-50 sm:text-base"
            >
              <WhatsAppIcon className="h-5 w-5 text-emerald-700" />
              {hero.whatsappCta}
            </a>
          </div>

          <a
            href="#video"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 underline-offset-4 hover:underline"
          >
            {hero.secondaryCta}
            <ArrowRightIcon className="h-4 w-4 rotate-90" />
          </a>

          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2.5">
            {hero.chips.map((chip) => (
              <li
                key={chip}
                className="flex items-center gap-2 text-sm font-medium text-slate-700"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {chip}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-rise relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            className="absolute -inset-3 rounded-[2.75rem] bg-emerald-100/60 blur-xl"
            aria-hidden="true"
          />
          <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 p-7 text-white shadow-2xl shadow-emerald-900/20 sm:p-9">
            <div
              className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-6 -top-10 h-40 w-40 rounded-full border border-white/10"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-400/10 blur-2xl"
              aria-hidden="true"
            />

            <p className="relative text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-emerald-200">
              {hero.promise.eyebrow}
            </p>

            <h2 className="relative mt-3 text-2xl font-semibold leading-snug tracking-tight sm:text-[1.7rem]">
              {hero.promise.title}
            </h2>

            <ul className="relative mt-7 space-y-4">
              {hero.promise.points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm leading-6 text-emerald-50 sm:text-[0.95rem]"
                >
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/15 text-emerald-100 ring-1 ring-white/20">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  {point}
                </li>
              ))}
            </ul>

            <div className="relative mt-8 flex items-center gap-2.5 rounded-2xl bg-white/10 px-4 py-3 text-xs font-medium text-emerald-50 ring-1 ring-white/15">
              <LockIcon className="h-4 w-4 shrink-0 text-emerald-200" />
              {hero.promise.footnote}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
