"use client";

import { useState } from "react";

export type BiodataDetail = {
  label: string;
  value: string;
};

export type BiodataGroup = {
  title?: string;
  items: BiodataDetail[];
};

export type BiodataTab = {
  id: string;
  label: string;
  groups: BiodataGroup[];
};

export function PublicBiodataTabs({
  tabs,
}: {
  tabs: BiodataTab[];
}) {
  const [activeId, setActiveId] = useState(
    tabs[0]?.id ?? ""
  );

  const active =
    tabs.find((tab) => tab.id === activeId) ?? tabs[0];

  if (!active) {
    return null;
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Biodata sections"
        className="flex gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1"
      >
        {tabs.map((tab) => {
          const selected = tab.id === active.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`biodata-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`biodata-panel-${tab.id}`}
              onClick={() => setActiveId(tab.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                selected
                  ? "bg-white text-emerald-800 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`biodata-panel-${active.id}`}
        aria-labelledby={`biodata-tab-${active.id}`}
        className="mt-2 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/70 sm:p-5"
      >
        <div className="space-y-4">
          {active.groups.map((group, index) => (
            <div
              key={group.title ?? index}
              className={
                index > 0
                  ? "border-t border-slate-100 pt-4"
                  : undefined
              }
            >
              {group.title && (
                <h2 className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                  {group.title}
                </h2>
              )}

              <dl
                className={`grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2 ${
                  group.title ? "mt-2.5" : ""
                }`}
              >
                {group.items.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      {item.label}
                    </dt>

                    <dd className="mt-0.5 whitespace-pre-line text-sm leading-5 text-slate-900">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
