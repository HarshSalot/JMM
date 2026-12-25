import { NextRequest, NextResponse } from "next/server";
import { authorizeCron } from "@/lib/cron-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const unauthorized = authorizeCron(request);

  if (unauthorized) {
    return unauthorized;
  }

  try {
    const now = new Date().toISOString();

    const { data, error } = await supabaseAdmin
      .from("match_introductions")
      .update({
        status: "expired",
      })
      .eq("status", "pending")
      .lt("expires_at", now)
      .select("id");

    if (error) {
      throw new Error(error.message);
    }

    return NextResponse.json(
      {
        status: "completed",
        expiredCount: data?.length ?? 0,
        ranAt: now,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error(
      "Expiry maintenance cron failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      {
        error: "Expiry maintenance failed.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
