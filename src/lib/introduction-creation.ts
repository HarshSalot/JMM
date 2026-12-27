import "server-only";

import {
  deliverIntroductionConsent,
  type ConsentPerson,
  type IntroductionDeliveryResult,
} from "@/lib/introduction-delivery";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type IntroductionSource = "manual" | "weekly" | "on_demand";

export type CreateIntroductionInput = {
  personA: ConsentPerson;
  personB: ConsentPerson;
  matchScore: number;
  source: IntroductionSource;
  weeklyRunId?: string | null;
  /**
   * Only used for source = "on_demand"; caps introductions created by
   * on-demand searches per UTC day inside the atomic database function.
   */
  dailyLimit?: number | null;
};

export type IntroductionCreationFailureReason =
  | "duplicate_pair"
  | "open_introduction"
  | "daily_cap"
  | "invalid"
  | "error";

export type CreateIntroductionResult =
  | {
      created: true;
      introductionId: string;
      delivery: IntroductionDeliveryResult;
    }
  | {
      created: false;
      reason: IntroductionCreationFailureReason;
      duplicate: boolean;
      error: string;
    };

type CreateIntroductionRow = {
  outcome: string;
  introduction_id: string | null;
};

function failure(
  reason: IntroductionCreationFailureReason,
  error: string
): CreateIntroductionResult {
  return {
    created: false,
    reason,
    duplicate: reason === "duplicate_pair",
    error,
  };
}

/**
 * Shared creation path for weekly and on-demand introductions.
 *
 * The database function serializes inserts so the one-open-introduction
 * rule and the daily on-demand cap hold even when two searches or a
 * weekly run overlap. Once the row exists, this sends the approved
 * Utility consent template to both people, creates per-recipient
 * biodata links when enabled, and records the message logs.
 */
export async function createIntroductionForPair(
  input: CreateIntroductionInput
): Promise<CreateIntroductionResult> {
  const { data, error } = await supabaseAdmin
    .rpc("create_match_introduction", {
      p_person_a_id: input.personA.id,
      p_person_b_id: input.personB.id,
      p_match_score: input.matchScore,
      p_source: input.source,
      p_weekly_run_id: input.weeklyRunId ?? null,
      p_daily_limit:
        input.source === "on_demand"
          ? (input.dailyLimit ?? null)
          : null,
    })
    .single();

  if (error || !data) {
    return failure(
      "error",
      error?.message ?? "Could not create the introduction."
    );
  }

  const row = data as CreateIntroductionRow;

  switch (row.outcome) {
    case "created": {
      if (!row.introduction_id) {
        return failure(
          "error",
          "The introduction was created without an ID."
        );
      }

      const delivery = await deliverIntroductionConsent(
        row.introduction_id,
        input.personA,
        input.personB,
        input.matchScore
      );

      return {
        created: true,
        introductionId: row.introduction_id,
        delivery,
      };
    }

    case "duplicate_pair":
      return failure(
        "duplicate_pair",
        "An active introduction already exists for these two people."
      );

    case "open_introduction":
      return failure(
        "open_introduction",
        "One of the people already has an open introduction."
      );

    case "daily_cap":
      return failure(
        "daily_cap",
        "The daily on-demand introduction limit has been reached."
      );

    case "invalid":
      return failure(
        "invalid",
        "A person cannot be matched with themselves."
      );

    default:
      return failure(
        "error",
        `Unexpected introduction creation outcome: ${row.outcome}`
      );
  }
}
