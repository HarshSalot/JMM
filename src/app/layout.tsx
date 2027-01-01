import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { siteConfig } from "@/content/site-config";
import { getSiteUrl } from "@/lib/site-url";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Jain Match — Jain matchmaking on WhatsApp & online",
    template: "%s · Jain Match",
  },
  description: siteConfig.description,
  applicationName: siteConfig.brand,
  keywords: [
    "Jain matchmaking",
    "Jain matrimony",
    "Jain Match",
    "Jain life partner",
    "NRI Jain matchmaking",
    "Jain marriage bureau",
  ],
  openGraph: {
    type: "website",
    siteName: siteConfig.brand,
    title: "Jain Match — Jain matchmaking on WhatsApp & online",
    description: siteConfig.description,
    url: "/main",
  },
  twitter: {
    card: "summary",
    title: "Jain Match — Jain matchmaking on WhatsApp & online",
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-white font-sans text-slate-900">
        {children}
      </body>
    </html>
  );
}
