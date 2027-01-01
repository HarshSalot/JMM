import Link from "next/link";

import { siteConfig } from "@/content/site-config";

import {
  ArrowRightIcon,
  CalendarIcon,
  LockIcon,
  MessageCircleIcon,
} from "./icons";

export function HowItWorks() {
  const { steps, matchFlows, privacyNote } = siteConfig;

  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            From first hello to family introduction, in six clear
            steps.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            No confusing forms and no public profiles to scroll
            through. Just a simple, transparent process designed
            around your comfort.
          </p>
        </div>

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-100">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-tight text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-14">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
              {matchFlows.eyebrow}
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              {matchFlows.title}
            </h3>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {matchFlows.items.map((item) => {
              const Icon =
                item.icon === "calendar"
                  ? CalendarIcon
                  : MessageCircleIcon;

              return (
                <div
                  key={item.tag}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:gap-5"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-700 text-white shadow-sm shadow-emerald-700/20">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <span className="inline-flex rounded-full bg-emerald-100/80 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-emerald-800">
                      {item.tag}
                    </span>
                    <h4 className="mt-2.5 text-base font-semibold tracking-tight text-slate-900">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <p className="flex items-start gap-3 text-sm leading-6 text-emerald-900">
            <LockIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
            <span>
              <strong className="font-semibold">
                Private by design.
              </strong>{" "}
              {privacyNote}
            </span>
          </p>

          <Link
            href="/main/register"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
          >
            Register now
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
