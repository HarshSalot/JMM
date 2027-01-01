import type { Metadata } from "next";

import { LegalShell } from "@/components/site/legal-shell";
import { contactLinks, siteConfig } from "@/content/site-config";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The terms that apply when you use the Jain Match website and matchmaking service.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of use" lastUpdated="January 2027">
      <p>
        These terms apply when you use this website or work with Jain
        Match. This is a plain-language starting point and should be
        reviewed before launch.
      </p>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          What Jain Match does
        </h2>
        <p className="mt-2">
          Jain Match is a personal matchmaking service for Jain
          families and individuals. We handpick and facilitate
          introductions based on the preferences you share. Profiles
          are never publicly browsable, and creating an account or
          browsing profiles on this website is not part of the
          service.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          No guarantee of a match
        </h2>
        <p className="mt-2">
          While we take care to suggest genuinely suitable
          introductions, Jain Match cannot guarantee a match or
          marriage. Final decisions always rest with the individuals
          and families involved.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          Sharing and verification
        </h2>
        <p className="mt-2">
          Information shared with you about a prospective match is
          confidential and should not be forwarded or shared without
          consent. Background verification, communication and
          decisions are the responsibility of the individuals and
          families involved.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          Fees
        </h2>
        <p className="mt-2">
          There is no charge to start a conversation. Any fees for
          matchmaking services are explained transparently before you
          agree to them.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          Contact us
        </h2>
        <p className="mt-2">
          Questions about these terms? Message us on WhatsApp or
          email{" "}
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
