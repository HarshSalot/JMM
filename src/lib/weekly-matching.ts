import "server-only";

import {
  findMutualPairCandidates,
  type PartnerPreference,
  type PersonWithPreference,
} from "@/lib/matching";
import { deliverIntroductionConsent } from "@/lib/introduction-delivery";
import { supabaseAdmin } from "@/lib/supabase-admin";

type ScheduledPerson = PersonWithPreference & {
  whatsapp_number: string;
};

type ExistingIntroduction = {
  person_a_id: string;
  person_b_id: string;
  status: string;
  created_at: string;
  updated_at: string;
};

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

const PERMANENT_BLOCK_STATUSES = new Set([
  "sending",
  "pending",
  "mutual_yes",
]);

const COOLDOWN_BLOCK_STATUSES = new Set([
  "declined",
  "expired",
  "send_failed",
]);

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

function pairKey(firstPersonId: string, secondPersonId: string) {
  return [firstPersonId, secondPersonId].sort().join(":");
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
    const [profilesResult, preferencesResult] =
      await Promise.all([
        supabaseAdmin
          .from("persons")
          .select(
            "id, profile_code, full_name, gender, date_of_birth, height_cm, diet, education_level, education_rank, education_detail, job_title, city, state_province, country, willing_to_relocate, active, whatsapp_number"
          )
          .eq("active", true),

        supabaseAdmin
          .from("partner_preferences")
          .select(
            "person_id, preferred_gender, min_age, max_age, min_height_cm, max_height_cm, accepted_diets, minimum_education_rank, accepted_countries, accepted_cities"
          ),
      ]);

    if (profilesResult.error) {
      throw new Error(profilesResult.error.message);
    }

    if (preferencesResult.error) {
      throw new Error(preferencesResult.error.message);
    }

    const profiles =
      (profilesResult.data ?? []) as ScheduledPerson[];

    const preferences =
      (preferencesResult.data ?? []) as PartnerPreference[];

    const preferencesByPerson = new Map(
      preferences.map((preference) => [
        preference.person_id,
        preference,
      ])
    );

    const completePeople: ScheduledPerson[] =
      profiles.flatMap((profile) => {
        const preference = preferencesByPerson.get(profile.id);

        if (!preference) {
          return [];
        }

        return [
          {
            ...profile,
            preferences: preference,
          },
        ];
      });

    const pairsEvaluated =
      (completePeople.length * (completePeople.length - 1)) / 2;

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

    const permanentlyBlocked =
      new Set<string>();
    const cooldownBlocked =
      new Set<string>();

    const cooldownCutoff =
      now.getTime() -
      reintroductionDays * 24 * 60 * 60 * 1000;

    for (const introduction of existingIntroductions) {
      const key = pairKey(
        introduction.person_a_id,
        introduction.person_b_id
      );

      if (
        PERMANENT_BLOCK_STATUSES.has(introduction.status)
      ) {
        permanentlyBlocked.add(key);
        continue;
      }

      if (
        COOLDOWN_BLOCK_STATUSES.has(introduction.status)
      ) {
        const lastActivity = new Date(
          introduction.updated_at ||
            introduction.created_at
        ).getTime();

        if (lastActivity >= cooldownCutoff) {
          cooldownBlocked.add(key);
        }
      }
    }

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
        permanentlyBlocked.has(key) ||
        cooldownBlocked.has(key)
      ) {
        continue;
      }

      const personACount =
        assignments.get(candidate.personA.id) ?? 0;
      const personBCount =
        assignments.get(candidate.personB.id) ?? 0;

      if (
        personACount >= perPersonLimit ||
        personBCount >= perPersonLimit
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
      const { data: introduction, error: introductionError } =
        await supabaseAdmin
          .from("match_introductions")
          .insert({
            person_a_id: pair.personA.id,
            person_b_id: pair.personB.id,
            match_score: pair.score,
            status: "sending",
            source: "weekly",
            weekly_run_id: run.id,
          })
          .select("id")
          .single();

      if (introductionError?.code === "23505") {
        errors.push(
          `Pair ${pair.personA.profile_code}/${pair.personB.profile_code} already has an active introduction.`
        );
        continue;
      }

      if (introductionError || !introduction) {
        throw new Error(
          introductionError?.message ??
            "Could not create a scheduled introduction."
        );
      }

      introductionsCreated += 1;

      const delivery = await deliverIntroductionConsent(
        introduction.id,
        pair.personA,
        pair.personB,
        pair.score
      );

      messagesSent += delivery.messagesSent;
      messagesFailed += delivery.messagesFailed;

      if (!delivery.bothSent) {
        errors.push(
          `Introduction ${introduction.id} delivery failed: ${
            delivery.combinedError || "Unknown WhatsApp error"
          }`
        );
      }

      if (delivery.persistenceError) {
        errors.push(
          `Introduction ${introduction.id} record update failed: ${delivery.persistenceError}`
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
