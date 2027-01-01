import type { Metadata } from "next";

import { Audience } from "@/components/site/audience";
import { Contact } from "@/components/site/contact";
import { Disclaimer } from "@/components/site/disclaimer";
import { Faq } from "@/components/site/faq";
import { Hero } from "@/components/site/hero";
import { HowItWorks } from "@/components/site/how-it-works";
import { MobileContactBar } from "@/components/site/mobile-contact-bar";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Testimonials } from "@/components/site/testimonials";
import { Values } from "@/components/site/values";
import { VideoSection } from "@/components/site/video-section";
import { siteConfig } from "@/content/site-config";

const pageTitle = "Jain Match — Jain matchmaking on WhatsApp & online";

export const metadata: Metadata = {
  title: {
    absolute: pageTitle,
  },
  description: siteConfig.description,
  alternates: {
    canonical: "/main",
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.brand,
    title: pageTitle,
    description: siteConfig.description,
    url: "/main",
  },
  twitter: {
    card: "summary",
    title: pageTitle,
    description: siteConfig.description,
  },
};

export default function MainPage() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        <Hero />
        <VideoSection />
        <HowItWorks />
        <Values />
        <Audience />
        <Testimonials />
        <Faq />
        <Contact />
        <Disclaimer />
      </main>

      <SiteFooter />

      <MobileContactBar />

      {/* Keeps the footer clear of the sticky mobile contact bar. */}
      <div aria-hidden="true" className="h-[4.25rem] md:hidden" />
    </>
  );
}
