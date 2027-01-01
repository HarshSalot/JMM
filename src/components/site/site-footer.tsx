import Link from "next/link";

import { contactLinks, siteConfig } from "@/content/site-config";

import { BrandMark } from "./brand-mark";
import { MailIcon, PhoneIcon, WhatsAppIcon } from "./icons";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link
              href="/main"
              aria-label="Jain Match — home"
              className="inline-flex"
            >
              <BrandMark className="h-11 w-11" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">
              {siteConfig.footer.blurb}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Explore
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-slate-600 transition-colors hover:text-emerald-700"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <Link
                  href="/main/register"
                  className="font-medium text-emerald-700 transition-colors hover:text-emerald-800"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
              Get in touch
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              <li>
                <a
                  href={contactLinks.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-emerald-700"
                >
                  <WhatsAppIcon className="h-4 w-4 text-emerald-700" />
                  WhatsApp us
                </a>
              </li>
              <li>
                <a
                  href={contactLinks.phone}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-emerald-700"
                >
                  <PhoneIcon className="h-4 w-4 text-emerald-700" />
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={contactLinks.email}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-emerald-700"
                >
                  <MailIcon className="h-4 w-4 text-emerald-700" />
                  {siteConfig.contact.email}
                </a>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
              <Link
                href="/privacy"
                className="underline-offset-4 hover:text-emerald-700 hover:underline"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="underline-offset-4 hover:text-emerald-700 hover:underline"
              >
                Terms
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 pt-6">
          <p className="text-xs leading-5 text-slate-500">
            {siteConfig.footer.disclaimer}
          </p>
          <p className="mt-3 text-xs text-slate-500">
            © {year} Jain Match. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
