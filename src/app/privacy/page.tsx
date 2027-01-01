import type { Metadata } from "next";

import { LegalShell } from "@/components/site/legal-shell";
import { contactLinks, siteConfig } from "@/content/site-config";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How Jain Match handles the personal information you share with us.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy" lastUpdated="January 2027">
      <p>
        Jain Match is a private matchmaking service, not a public
        directory. This page explains, in plain language, how we
        handle the information you share with us. It is a starting
        point and should be reviewed before launch.
      </p>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          What we collect
        </h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          <li>
            Contact details you give us — name, phone number,
            WhatsApp number and email address.
          </li>
          <li>
            Profile details and partner preferences you share during
            registration and the matchmaking process, including
            photos where you choose to provide them.
          </li>
          <li>
            Notes from our conversations with you so our team can
            follow up on your registration and support you through
            your search.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          How we use it
        </h2>
        <p className="mt-2">
          We use your information to review your registration, find
          suitable matches through our matching system, share
          introductions when both sides accept, and stay in touch
          with you about your matchmaking journey. We do not sell
          your information or use it for unrelated marketing.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          Sharing with others
        </h2>
        <p className="mt-2">
          Nothing about you is shown publicly on this website.
          Profile details are shared privately with a prospective
          match and their family only when there is interest on both
          sides, and contact details are exchanged only after a
          mutual yes.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          Your choices
        </h2>
        <p className="mt-2">
          You can ask us to correct or delete your information, or
          withdraw from the process, at any time. We will confirm
          what has been removed. Messages we send through WhatsApp
          are subject to WhatsApp&apos;s own privacy terms.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          Contact us
        </h2>
        <p className="mt-2">
          For any privacy question, message us on WhatsApp or email{" "}
          <a
            href={contactLinks.email}
            className="font-medium text-emerald-700 hover:underline"
          >
            {siteConfig.contact.email}
          </a>
          .
        </p>
      </section>
    </LegalShell>
  );
}
