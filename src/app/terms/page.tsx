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
          Jain Match (JMM) connects Jain individuals for marriage and
          supports them through their partner search. You can
          register on WhatsApp or through the website, and our team
          reviews every registration within 24 hours. Our matching
          system then finds suitable matches, which are sent to you
          on WhatsApp. Profiles are never publicly browsable, and
          contact details are shared only after both sides accept.
        </p>
      </section>

      <section>
        <h2 className="text-base font-semibold text-slate-900">
          No guarantee of a match
        </h2>
        <p className="mt-2">
          While we work to bring you genuinely suitable matches, Jain
          Match cannot guarantee a match or marriage. Final decisions
          always rest with the individuals and families involved.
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
          Limitation of responsibility
        </h2>
        <p className="mt-2">
          Jain Match does not verify family background, education,
          income, health or other details shared by users, and is not
          responsible for any mishap — loss, fraud, dispute or
          inconvenience — that may arise during or after the
          matchmaking process. We encourage you to take your time and
          do your own due diligence before proceeding.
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
