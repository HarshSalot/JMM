import type { ReactNode } from "react";

import { contactLinks, siteConfig } from "@/content/site-config";

import {
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "./icons";

function ContactRow({
  icon,
  label,
  value,
  href,
  external = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}) {
  return (
    <li>
      <a
        href={href}
        {...(external
          ? { target: "_blank", rel: "noopener noreferrer" }
          : {})}
        className="group flex items-center gap-4 rounded-2xl px-3 py-2.5 -mx-3 transition-colors hover:bg-white/10"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-100 ring-1 ring-white/15">
          {icon}
        </span>
        <span className="min-w-0">
          <span className="block text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-emerald-200">
            {label}
          </span>
          <span className="mt-0.5 block truncate text-sm font-medium text-white group-hover:underline">
            {value}
          </span>
        </span>
      </a>
    </li>
  );
}

export function Contact() {
  const { contact } = siteConfig;

  return (
    <section
      id="contact"
      className="scroll-mt-24 bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-emerald-800 via-emerald-800 to-teal-900 px-6 py-12 text-white shadow-2xl shadow-emerald-900/20 sm:px-12 sm:py-16 lg:px-16">
          <div
            className="pointer-events-none absolute -right-24 -top-28 h-96 w-96 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -right-8 -top-12 h-60 w-60 rounded-full border border-white/10"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">
                Contact
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Let&apos;s start with a conversation.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-7 text-emerald-50/90">
                Tell us a little about yourself and what you&apos;re
                looking for. There is no fee to reach out, and
                everything you share stays confidential.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={contactLinks.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-emerald-800 shadow-lg transition hover:bg-emerald-50"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Message us on WhatsApp
                </a>

                <a
                  href={contactLinks.phone}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  <PhoneIcon className="h-4 w-4" />
                  Call {contact.phoneDisplay}
                </a>
              </div>

              <p className="mt-4 text-xs text-emerald-100/80">
                {contact.replyTime}
              </p>
            </div>

            <div className="rounded-3xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur-sm sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-200">
                Reach us
              </p>

              <ul className="mt-4 space-y-1">
                <ContactRow
                  icon={<WhatsAppIcon className="h-5 w-5" />}
                  label="WhatsApp"
                  value={contact.whatsappDisplay}
                  href={contactLinks.whatsapp}
                  external
                />
                <ContactRow
                  icon={<PhoneIcon className="h-5 w-5" />}
                  label="Phone"
                  value={contact.phoneDisplay}
                  href={contactLinks.phone}
                />
                <ContactRow
                  icon={<MailIcon className="h-5 w-5" />}
                  label="Email"
                  value={contact.email}
                  href={contactLinks.email}
                />
              </ul>

              <div className="mt-5 space-y-3 border-t border-white/15 pt-5 text-sm text-emerald-50/90">
                <p className="flex items-center gap-3">
                  <ClockIcon className="h-4 w-4 shrink-0 text-emerald-200" />
                  {contact.hours}
                </p>
                <p className="flex items-center gap-3">
                  <MapPinIcon className="h-4 w-4 shrink-0 text-emerald-200" />
                  {contact.serviceArea}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
