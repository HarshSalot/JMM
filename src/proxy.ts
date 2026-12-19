import { NextRequest, NextResponse } from "next/server";

function unauthorizedResponse() {
  return new NextResponse("Administrator authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Jain Match Demo", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}

export function proxy(request: NextRequest) {
    if (
  request.nextUrl.pathname ===
  "/api/whatsapp/webhook"
) {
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

    return NextResponse.next();
  } catch {
    return unauthorizedResponse();
  }
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};