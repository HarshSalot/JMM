import type { Metadata } from "next";

import { Audience } from "@/components/site/audience";
import { Contact } from "@/components/site/contact";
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

export const metadata: Metadata = {
  title: {
    absolute: "Jain Match — Personal Jain matchmaking",
  },
  description: siteConfig.description,
  alternates: {
    canonical: "/main",
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.brand,
    title: "Jain Match — Personal Jain matchmaking",
    description: siteConfig.description,
    url: "/main",
  },
  twitter: {
    card: "summary",
    title: "Jain Match — Personal Jain matchmaking",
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
      </main>

      <SiteFooter />

      <MobileContactBar />

      {/* Keeps the footer clear of the sticky mobile contact bar. */}
      <div aria-hidden="true" className="h-[4.25rem] md:hidden" />
    </>
  );
}
