import { siteConfig } from "@/content/site-config";

import { QuoteIcon } from "./icons";

export function Testimonials() {
  const testimonials = siteConfig.testimonials;

  if (testimonials.length === 0) {
    return null;
  }

  const hasPlaceholders = testimonials.some(
    (testimonial) => testimonial.placeholder,
  );

  return (
    <section
      id="stories"
      className="scroll-mt-24 bg-slate-50 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            Stories
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Families who trusted us with their story.
          </h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <figure
              key={`${testimonial.name}-${testimonial.context}`}
              className="flex flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200/70 sm:p-7"
            >
              <div className="flex items-center justify-between gap-3">
                <QuoteIcon className="h-6 w-6 text-emerald-200" />
                {testimonial.placeholder && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-slate-500">
                    Sample
                  </span>
                )}
              </div>

              <blockquote className="mt-4 flex-1 text-sm leading-7 text-slate-700">
                “{testimonial.quote}”
              </blockquote>

              <figcaption className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm font-semibold text-slate-900">
                  {testimonial.name}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {testimonial.context}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>

        {hasPlaceholders && (
          <p className="mt-6 text-xs text-slate-500">
            Sample stories are shown for layout preview. Real family
            stories will be added before launch.
          </p>
        )}
      </div>
    </section>
  );
}
