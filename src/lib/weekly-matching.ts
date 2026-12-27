import "server-only";

import { createIntroductionForPair } from "@/lib/introduction-creation";
import {
  buildIntroductionEligibility,
  pairKey,
  type ExistingIntroduction,
} from "@/lib/introduction-eligibility";
import { loadMatchingPool } from "@/lib/match-pool";
import { findMutualPairCandidates } from "@/lib/matching";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type WeeklyRunResult = {
  status:
    | "completed"
    | "completed_with_errors"
    | "already_processed";
  runKey: string;
  environment: string;
  weeklyRunId?: string;
  pairsEvaluated?: number;
  candidatePairs?: number;
  introductionsCreated?: number;
  messagesSent?: number;
  messagesFailed?: number;
  errorMessage?: string | null;
};

function environmentName() {
  return process.env.VERCEL_ENV?.trim() || "local";
}

function numericSetting(
  name: string,
  fallback: number,
  minimum: number
) {
  const parsed = Number.parseInt(process.env[name] ?? "", 10);

  if (!Number.isInteger(parsed) || parsed < minimum) {
    return fallback;
  }

  return parsed;
}

function sanitizeError(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Unknown error";

  return message.slice(0, 1000);
}

export async function runWeeklyMatching(): Promise<WeeklyRunResult> {
  const environment = environmentName();
  const now = new Date();
  const runDate = now.toISOString().slice(0, 10);
  const runKey = `${environment}:${runDate}`;

  const perPersonLimit = numericSetting(
    "WEEKLY_MATCH_LIMIT_PER_PERSON",
    1,
    1
  );

  const totalLimit = numericSetting(
    "WEEKLY_MAX_INTRODUCTIONS_TOTAL",
    2,
    1
  );

  const reintroductionDays = numericSetting(
    "WEEKLY_REINTRODUCTION_DAYS",
    90,
    0
  );

  const { data: run, error: runError } = await supabaseAdmin
    .from("weekly_match_runs")
    .insert({
      run_key: runKey,
      environment,
      status: "running",
    })
    .select("id")
    .single();

  if (runError?.code === "23505") {
    return {
      status: "already_processed",
      runKey,
      environment,
    };
  }

  if (runError || !run) {
    throw new Error(
      runError?.message ??
        "Could not create the weekly match run."
    );
  }

  try {
    const { completePeople, pairsEvaluated } =
      await loadMatchingPool();

    const candidatePairs =
      findMutualPairCandidates(completePeople);

    const { data: existingData, error: existingError } =
      await supabaseAdmin
        .from("match_introductions")
        .select(
          "person_a_id, person_b_id, status, created_at, updated_at"
        );

    if (existingError) {
      throw new Error(existingError.message);
    }

    const existingIntroductions =
      (existingData ?? []) as ExistingIntroduction[];

    const eligibility = buildIntroductionEligibility(
      existingIntroductions,
      now,
      reintroductionDays
    );

    // One open introduction per person. This also caps a single weekly
    // run at one new introduction per person regardless of the
    // configured per-person limit.
    const perPersonRunLimit = Math.min(perPersonLimit, 1);

    const selectedPairs: typeof candidatePairs = [];
    const assignments = new Map<string, number>();

    for (const candidate of candidatePairs) {
      if (selectedPairs.length >= totalLimit) {
        break;
      }

      const key = pairKey(
        candidate.personA.id,
        candidate.personB.id
      );

      if (
        eligibility.permanentlyBlockedPairs.has(key) ||
        eligibility.cooldownBlockedPairs.has(key) ||
        eligibility.peopleWithOpenIntroductions.has(
          candidate.personA.id
        ) ||
        eligibility.peopleWithOpenIntroductions.has(
          candidate.personB.id
        )
      ) {
        continue;
      }

      const personACount =
        assignments.get(candidate.personA.id) ?? 0;
      const personBCount =
        assignments.get(candidate.personB.id) ?? 0;

      if (
        personACount >= perPersonRunLimit ||
        personBCount >= perPersonRunLimit
      ) {
        continue;
      }

      selectedPairs.push(candidate);

      assignments.set(candidate.personA.id, personACount + 1);
      assignments.set(candidate.personB.id, personBCount + 1);
    }

    let introductionsCreated = 0;
    let messagesSent = 0;
    let messagesFailed = 0;
    const errors: string[] = [];

    for (const pair of selectedPairs) {
      const creation = await createIntroductionForPair({
        personA: pair.personA,
        personB: pair.personB,
        matchScore: pair.score,
        source: "weekly",
        weeklyRunId: run.id,
      });

      if (!creation.created) {
        const pairLabel = `${pair.personA.profile_code}/${pair.personB.profile_code}`;

        if (
          creation.reason === "duplicate_pair" ||
          creation.reason === "open_introduction" ||
          creation.reason === "daily_cap"
        ) {
          errors.push(
            `Pair ${pairLabel} skipped: ${creation.error}`
          );
          continue;
        }

        throw new Error(
          `Could not create a scheduled introduction for ${pairLabel}: ${creation.error}`
        );
      }

      introductionsCreated += 1;

      const { delivery, introductionId } = creation;

      messagesSent += delivery.messagesSent;
      messagesFailed += delivery.messagesFailed;

      if (!delivery.bothSent) {
        errors.push(
          `Introduction ${introductionId} delivery failed: ${
            delivery.combinedError || "Unknown WhatsApp error"
          }`
        );
      }

      if (delivery.persistenceError) {
        errors.push(
          `Introduction ${introductionId} record update failed: ${delivery.persistenceError}`
        );
      }
    }

    const completedAt = new Date().toISOString();
    const status =
      errors.length > 0 || messagesFailed > 0
        ? "completed_with_errors"
        : "completed";

    const errorMessage =
      errors.join(" | ").slice(0, 2000) || null;

    const { error: completionError } = await supabaseAdmin
      .from("weekly_match_runs")
      .update({
        status,
        pairs_evaluated: pairsEvaluated,
        candidate_pairs: candidatePairs.length,
        introductions_created: introductionsCreated,
        messages_sent: messagesSent,
        messages_failed: messagesFailed,
        error_message: errorMessage,
        completed_at: completedAt,
      })
      .eq("id", run.id);

    if (completionError) {
      throw new Error(completionError.message);
    }

    return {
      status,
      runKey,
      environment,
      weeklyRunId: run.id,
      pairsEvaluated,
      candidatePairs: candidatePairs.length,
      introductionsCreated,
      messagesSent,
      messagesFailed,
      errorMessage,
    };
  } catch (error) {
    const message = sanitizeError(error);

    await supabaseAdmin
      .from("weekly_match_runs")
      .update({
        status: "failed",
        error_message: message,
        completed_at: new Date().toISOString(),
      })
      .eq("id", run.id);

    console.error(
      `Weekly matching run ${runKey} failed:`,
      message
    );

    throw new Error(message);
  }
}
