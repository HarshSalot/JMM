"use client";

import Link from "next/link";
import { useState } from "react";

import { contactLinks, siteConfig } from "@/content/site-config";

import { Wordmark } from "./brand-mark";
import {
  ArrowRightIcon,
  CloseIcon,
  MenuIcon,
  WhatsAppIcon,
} from "./icons";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8 md:h-20">
        <Link
          href="/main"
          aria-label="Jain Match — home"
          onClick={() => setOpen(false)}
        >
          <Wordmark />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 lg:flex"
        >
          {siteConfig.nav.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-emerald-700"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/main/register"
            className="hidden items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800 sm:inline-flex"
          >
            Register
            <ArrowRightIcon className="h-4 w-4" />
          </Link>

          <a
            href={contactLinks.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Jain Match on WhatsApp"
            className="hidden h-10 w-10 place-items-center rounded-full border border-emerald-200 text-emerald-700 transition-colors hover:bg-emerald-50 sm:grid"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <CloseIcon className="h-5 w-5" />
            ) : (
              <MenuIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="border-t border-slate-200 bg-white lg:hidden"
        >
          <nav
            aria-label="Mobile"
            className="mx-auto flex max-w-6xl flex-col px-5 py-4 sm:px-8"
          >
            {siteConfig.nav.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-slate-100 py-3 text-base font-medium text-slate-700 last:border-b-0 hover:text-emerald-700"
              >
                {item.label}
                <ArrowRightIcon className="h-4 w-4 text-slate-400" />
              </a>
            ))}

            <div className="mt-4 flex flex-col gap-2.5">
              <Link
                href="/main/register"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Register on website
                <ArrowRightIcon className="h-4 w-4" />
              </Link>

              <a
                href={contactLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Register on WhatsApp
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
