"use client";

import Image from "next/image";
import { useState } from "react";

import { siteConfig } from "@/content/site-config";

import { PlayIcon } from "./icons";

function getYouTubeId(url: string): string | null {
  const trimmed = url.trim();

  if (!trimmed) {
    return null;
  }

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);

    if (parsed.hostname === "youtu.be") {
      return (
        parsed.pathname.split("/").filter(Boolean)[0] ?? null
      );
    }

    if (
      parsed.hostname === "youtube.com" ||
      parsed.hostname.endsWith(".youtube.com") ||
      parsed.hostname === "youtube-nocookie.com"
    ) {
      const paramId = parsed.searchParams.get("v");

      if (paramId) {
        return paramId;
      }

      const match = parsed.pathname.match(
        /^\/(?:embed|shorts|live)\/([^/?]+)/,
      );

      return match?.[1] ?? null;
    }
  } catch {
    return null;
  }

  return null;
}

export function VideoExplainer() {
  const { video } = siteConfig;
  const [playing, setPlaying] = useState(false);

  const youtubeId =
    video.youtubeUrl ? getYouTubeId(video.youtubeUrl) : null;
  const canPlay = Boolean(youtubeId || video.mp4Url);
  const poster = video.posterImage;

  const showYouTube = playing && Boolean(youtubeId);
  const showMp4 = playing && !youtubeId && Boolean(video.mp4Url);

  const badge = (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-emerald-50 ring-1 ring-white/15 backdrop-blur-sm">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
      How Jain Match works
    </span>
  );

  const duration = (
    <span className="hidden rounded-full bg-emerald-950/40 px-3 py-1.5 text-xs font-medium text-emerald-100 ring-1 ring-white/10 backdrop-blur-sm sm:inline-flex">
      {video.durationLabel}
    </span>
  );

  const background = poster ? (
    <>
      <Image
        src={poster}
        alt=""
        fill
        sizes="(min-width: 1024px) 1024px, 92vw"
        className="object-cover"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-emerald-950/85 via-emerald-950/35 to-emerald-950/25"
        aria-hidden="true"
      />
    </>
  ) : (
    <>
      <div
        className="absolute inset-0 bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-950"
        aria-hidden="true"
      />
      <div
        className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10"
        aria-hidden="true"
      />
      <div
        className="absolute -right-10 -top-10 h-52 w-52 rounded-full border border-white/10"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-emerald-400/10 blur-2xl"
        aria-hidden="true"
      />
    </>
  );

  return (
    <div className="relative overflow-hidden rounded-[1.75rem] bg-emerald-950 shadow-2xl shadow-emerald-950/25 ring-1 ring-emerald-950/10 sm:rounded-[2rem]">
      <div className="relative aspect-video w-full">
        {showYouTube && youtubeId ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : showMp4 ? (
          <video
            className="absolute inset-0 h-full w-full bg-black object-contain"
            src={video.mp4Url}
            poster={poster || undefined}
            controls
            autoPlay
            playsInline
          />
        ) : canPlay ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${video.title}`}
            className="group absolute inset-0 flex h-full w-full cursor-pointer flex-col justify-between p-5 text-left sm:p-8"
          >
            {background}

            <span className="relative flex items-center justify-between gap-3">
              {badge}
              {duration}
            </span>

            <span className="relative flex flex-1 flex-col items-center justify-center gap-4">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-emerald-800 shadow-xl ring-4 ring-white/20 transition-transform duration-200 group-hover:scale-105 sm:h-20 sm:w-20">
                <PlayIcon className="ml-1 h-7 w-7 sm:h-8 sm:w-8" />
              </span>
              <span className="text-sm font-semibold text-white sm:text-base">
                Watch the explainer
              </span>
            </span>

            <span className="relative hidden text-xs font-medium text-emerald-100/90 sm:block">
              {video.title}
            </span>
          </button>
        ) : (
          <div
            role="img"
            aria-label="Explainer video — coming soon"
            className="absolute inset-0 flex h-full w-full flex-col justify-between p-5 sm:p-8"
          >
            {background}

            <div className="relative flex items-center justify-between gap-3">
              {badge}
              {duration}
            </div>

            <div className="relative flex flex-1 flex-col items-center justify-center gap-3 px-2 text-center sm:gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-sm sm:h-16 sm:w-16">
                <PlayIcon className="ml-1 h-6 w-6 sm:h-7 sm:w-7" />
              </span>
              <p className="text-base font-semibold text-white sm:text-xl">
                {video.placeholderTitle}
              </p>
              <p className="hidden max-w-md text-xs leading-5 text-emerald-100/85 sm:block sm:text-sm">
                {video.placeholderBody}
              </p>
            </div>

            <div className="relative hidden flex-wrap gap-2 md:flex">
              {video.chapters.map((chapter, index) => (
                <span
                  key={chapter}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[0.7rem] font-medium text-emerald-50 ring-1 ring-white/10 backdrop-blur-sm"
                >
                  <span className="text-emerald-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {chapter}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
