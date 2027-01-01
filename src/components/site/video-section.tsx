import { siteConfig } from "@/content/site-config";

import { VideoExplainer } from "./video-explainer";

export function VideoSection() {
  const { video } = siteConfig;

  return (
    <section
      id="video"
      className="scroll-mt-24 bg-slate-50 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">
            {video.eyebrow}
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {video.title}
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">
            {video.description}
          </p>
        </div>

        <div className="mt-10 sm:mt-12">
          <VideoExplainer />
        </div>
      </div>
    </section>
  );
}
