import type { NextConfig } from "next";

const legacyAdminRedirects: Array<{
  source: string;
  destination: string;
}> = [
  { source: "/admin", destination: "/backoffice" },
  { source: "/admin/:path*", destination: "/backoffice/:path*" },
  { source: "/profiles", destination: "/backoffice/profiles" },
  {
    source: "/profiles/:path*",
    destination: "/backoffice/profiles/:path*",
  },
  { source: "/matches", destination: "/backoffice/matches" },
  {
    source: "/matches/:path*",
    destination: "/backoffice/matches/:path*",
  },
  {
    source: "/introductions",
    destination: "/backoffice/introductions",
  },
  {
    source: "/introductions/:path*",
    destination: "/backoffice/introductions/:path*",
  },
  { source: "/messages", destination: "/backoffice/messages" },
  {
    source: "/messages/:path*",
    destination: "/backoffice/messages/:path*",
  },
  { source: "/weekly-runs", destination: "/backoffice/weekly-runs" },
  {
    source: "/weekly-runs/:path*",
    destination: "/backoffice/weekly-runs/:path*",
  },
  {
    source: "/backoffice/database",
    destination: "/backoffice/profiles",
  },
];

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Biodata photo uploads are capped at 5 MB in the action;
      // leave a little room for multipart form overhead.
      bodySizeLimit: "6mb",
    },
  },

  async redirects() {
    return legacyAdminRedirects.map(({ source, destination }) => ({
      source,
      destination,
      permanent: true,
    }));
  },

  async headers() {
    return [
      {
        source: "/match/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "Referrer-Policy",
            value: "no-referrer",
          },
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0",
          },
        ],
      },
      {
        source: "/backoffice/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
          {
            key: "Cache-Control",
            value: "private, no-store, max-age=0",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
