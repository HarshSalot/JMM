import type { ComponentType, SVGProps } from "react";

import { siteConfig } from "@/content/site-config";

import {
  FlowerIcon,
  GlobeIcon,
  HeartIcon,
  MapPinIcon,
} from "./icons";

const AUDIENCE_ICONS: Record<
  string,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  map: MapPinIcon,
  globe: GlobeIcon,
  heart: HeartIcon,
  flower: FlowerIcon,
};

export function Audience() {
  return (
    <section
      id="who-we-help"
      className="scroll-mt-24 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Who we help
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Wherever you are in your journey, we meet you there.
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            Jain Match works with individuals and families across
            India and around the world, always with the same care and
            discretion.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {siteConfig.audience.map((item) => {
            const Icon =
              AUDIENCE_ICONS[item.icon] ?? HeartIcon;

            return (
              <div
                key={item.title}
                className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-6 transition duration-200 hover:border-emerald-200 hover:bg-emerald-50/30"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-700 text-white shadow-sm shadow-emerald-700/20">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
