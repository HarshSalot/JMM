import { NextRequest, NextResponse } from "next/server";

function unauthorizedResponse() {
  return new NextResponse("Administrator authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Jain Match Backoffice", charset="UTF-8"',
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

// Public-facing pages. Everything else, including /backoffice and any
// unknown route, requires administrator credentials.
const PUBLIC_PAGES = new Set([
  "/",
  "/main",
  "/main/register",
  "/privacy",
  "/terms",
]);

// Assets referenced by the public pages. The matcher below excludes the
// Next.js build output and icon/robots files; these are the content
// folders under /public.
const PUBLIC_ASSET_PREFIXES = ["/images/", "/videos/", "/og/"];

const PUBLIC_MACHINE_PATHS = new Set([
  "/api/whatsapp/webhook",
  "/api/cron/weekly-matches",
  "/api/cron/maintenance",
]);

function isPublicBiodataPath(pathname: string) {
  // The page itself validates the token hash and expiry. It must be
  // reachable from a WhatsApp link without administrator credentials.
  return /^\/match\/[^/]+\/?$/.test(pathname);
}

function isPublicPath(pathname: string) {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  return (
    PUBLIC_PAGES.has(normalized) ||
    PUBLIC_MACHINE_PATHS.has(pathname) ||
    isPublicBiodataPath(pathname) ||
    PUBLIC_ASSET_PREFIXES.some((prefix) =>
      pathname.startsWith(prefix),
    )
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isPublicPath(pathname)) {
    // Public pages are static; machine routes validate their own
    // credentials (Meta signature or Cron Bearer secret) and the
    // biodata page validates its private token.
    return NextResponse.next();
  }

  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    return new NextResponse(
      "Administrator credentials have not been configured.",
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Basic ")) {
    return unauthorizedResponse();
  }

  try {
    const encodedCredentials = authorization.slice(6);
    const decodedCredentials = Buffer.from(
      encodedCredentials,
      "base64",
    ).toString("utf8");

    const separatorPosition = decodedCredentials.indexOf(":");

    if (separatorPosition === -1) {
      return unauthorizedResponse();
    }

    const username = decodedCredentials.slice(0, separatorPosition);
    const password = decodedCredentials.slice(separatorPosition + 1);

    if (
      username !== expectedUsername ||
      password !== expectedPassword
    ) {
      return unauthorizedResponse();
    }

    const response = NextResponse.next();
    // Keep the administrative area out of search indexes even if a
    // link to it is ever shared.
    response.headers.set(
      "X-Robots-Tag",
      "noindex, nofollow, noarchive",
    );
    return response;
  } catch {
    return unauthorizedResponse();
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
