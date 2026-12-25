import "server-only";

import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

/**
 * Returns a response when the request is not authorized as a Cron call,
 * or null when the Bearer token matches CRON_SECRET.
 */
export function authorizeCron(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();

  if (!secret) {
    return NextResponse.json(
      {
        error: "Cron secret is not configured.",
      },
      {
        status: 503,
        headers: NO_STORE_HEADERS,
      }
    );
  }

  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(
    request.headers.get("authorization") ?? ""
  );

  if (
    expected.length !== received.length ||
    !timingSafeEqual(expected, received)
  ) {
    return NextResponse.json(
      {
        error: "Unauthorized.",
      },
      {
        status: 401,
        headers: NO_STORE_HEADERS,
      }
    );
  }

  return null;
}
