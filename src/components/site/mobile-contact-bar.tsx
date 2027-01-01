import Link from "next/link";

import { contactLinks } from "@/content/site-config";

import { ArrowRightIcon, PhoneIcon, WhatsAppIcon } from "./icons";

export function MobileContactBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-6xl items-center gap-2.5">
        <Link
          href="/main/register"
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm active:bg-emerald-800"
        >
          Register
          <ArrowRightIcon className="h-4 w-4" />
        </Link>

        <a
          href={contactLinks.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with Jain Match on WhatsApp"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-emerald-200 text-emerald-700 active:bg-emerald-50"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </a>

        <a
          href={contactLinks.phone}
          aria-label="Call Jain Match"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-slate-200 text-emerald-700 active:bg-emerald-50"
        >
          <PhoneIcon className="h-5 w-5" />
        </a>
      </div>
    </div>
  );
}
