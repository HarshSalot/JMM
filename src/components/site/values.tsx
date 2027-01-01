import type { ComponentType, SVGProps } from "react";

import { siteConfig } from "@/content/site-config";

import {
  BadgeCheckIcon,
  FlowerIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "./icons";

const VALUE_ICONS: Record<
  string,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  shield: ShieldCheckIcon,
  flower: FlowerIcon,
  sparkles: SparklesIcon,
  badge: BadgeCheckIcon,
};

export function Values() {
  return (
    <section
      id="why-us"
      className="scroll-mt-24 bg-emerald-50/60 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Why Jain Match
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Matchmaking that is private, thoughtful and rooted in
            your values.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            We are not a listing site. Our matching system and our
            team work quietly behind the scenes so you can focus on
            getting to know the right person.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {siteConfig.values.map((value) => {
            const Icon = VALUE_ICONS[value.icon] ?? SparklesIcon;

            return (
              <div
                key={value.title}
                className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-base font-semibold tracking-tight text-slate-900">
                  {value.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
