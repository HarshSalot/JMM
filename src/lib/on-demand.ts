import "server-only";

import {
  buildIntroductionEligibility,
  pairKey,
  type ExistingIntroduction,
} from "@/lib/introduction-eligibility";
import { createIntroductionForPair } from "@/lib/introduction-creation";
import { findMutualPairCandidates } from "@/lib/matching";
import { loadMatchingPool } from "@/lib/match-pool";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  ON_DEMAND_HELP_PAYLOAD,
  ON_DEMAND_SEARCH_PAYLOAD,
  sendOnDemandMenu,
  sendServiceText,
} from "@/lib/whatsapp";

const MENU_DEDUPE_HOURS = 24;
const SEARCH_CLAIM_SECONDS = 120;
const DEFAULT_SEARCH_COOLDOWN_DAYS = 5;
const DEFAULT_DAILY_INTRODUCTION_LIMIT = 25;
const DEFAULT_REINTRODUCTION_DAYS = 90;

type ActiveMember = {
  id: string;
  profile_code: string;
  full_name: string;
  whatsapp_number: string;
};

type SearchState = {
  next_search_at: string | null;
  search_in_progress_until: string | null;
};

type SearchRequestResult =
  | "matched"
  | "no_match"
  | "cooldown"
  | "open_introduction"
  | "daily_cap"
  | "profile_incomplete"
  | "search_in_progress"
  | "failed";

type SearchOutcome = {
  result: SearchRequestResult;
  introductionId?: string | null;
  matchedPersonId?: string | null;
  nextSearchAt?: string | null;
  error?: string | null;
};

type SearchClaim = {
  claimed: boolean;
  next_search_at: string | null;
  search_in_progress_until: string | null;
};

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

function errorText(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Unknown WhatsApp error";
}

function numericSetting(
  name: string,
  fallback: number,
  minimum: number
) {
  const parsed = Number.parseInt(
    process.env[name] ?? "",
    10
  );

  if (!Number.isInteger(parsed) || parsed < minimum) {
    return fallback;
  }

  return parsed;
}

function formatIstDateTime(value: string) {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(value));

  return `${formatted} IST`;
}

function buildHelpMessage() {
  const contact =
    process.env.WHATSAPP_HELP_CONTACT?.trim();

  return [
    "Jain Match help",
    "",
    'Send "hi" to open the menu.',
    'Tap "Search match for me" to request a new mutual introduction now.',
    "Weekly automatic matching still runs every week for eligible members.",
    "Introductions are shared only when both members select Yes.",
    "Your private biodata link expires after 7 days.",
    "Contact details are never revealed before mutual Yes.",
    "",
    contact
      ? `For account help, contact: ${contact}`
      : "For profile or account help, contact the Jain Match administrator and include your profile code.",
  ].join("\n");
}

async function findActiveMemberByPhone(
  senderPhone: string
): Promise<ActiveMember | null> {
  const normalizedSender = normalizePhone(senderPhone);

  if (!normalizedSender) {
    return null;
  }

  const { data, error } = await supabaseAdmin
    .from("persons")
    .select(
      "id, profile_code, full_name, whatsapp_number"
    )
    .eq("active", true);

  if (error) {
    throw new Error(error.message);
  }

  const matches = ((data ?? []) as ActiveMember[]).filter(
    (person) =>
      normalizePhone(person.whatsapp_number) ===
      normalizedSender
  );

  if (matches.length > 1) {
    console.warn(
      "WhatsApp sender matches multiple active profiles; message ignored."
    );
    return null;
  }

  return matches[0] ?? null;
}

async function claimInboundEvent(
  metaMessageId: string,
  personId: string,
  eventType: "menu" | "search" | "help"
) {
  const { error } = await supabaseAdmin
    .from("whatsapp_inbound_events")
    .insert({
      meta_message_id: metaMessageId,
      person_id: personId,
      event_type: eventType,
      status: "processing",
    });

  if (error?.code === "23505") {
    return false;
  }

  if (error) {
    throw new Error(error.message);
  }

  return true;
}

async function completeInboundEvent(
  metaMessageId: string,
  status: "processed" | "failed",
  message?: string | null
) {
  const { error } = await supabaseAdmin
    .from("whatsapp_inbound_events")
    .update({
      status,
      error_message: message?.slice(0, 1000) ?? null,
      processed_at: new Date().toISOString(),
    })
    .eq("meta_message_id", metaMessageId);

  if (error) {
    console.error(
      "Could not update WhatsApp inbound event:",
      error.message
    );
  }
}

async function recordSearchRequest(input: {
  personId: string;
  metaMessageId: string;
  result: SearchRequestResult;
  matchedPersonId?: string | null;
  introductionId?: string | null;
  nextSearchAt?: string | null;
  errorMessage?: string | null;
  createdAt?: string;
}) {
  const { error } = await supabaseAdmin
    .from("match_search_requests")
    .insert({
      person_id: input.personId,
      meta_message_id: input.metaMessageId,
      result: input.result,
      matched_person_id: input.matchedPersonId ?? null,
      introduction_id: input.introductionId ?? null,
      next_search_at: input.nextSearchAt ?? null,
      error_message:
        input.errorMessage?.slice(0, 1000) ?? null,
      created_at:
        input.createdAt ?? new Date().toISOString(),
    });

  if (error?.code === "23505") {
    return;
  }

  if (error) {
    throw new Error(error.message);
  }
}

async function releaseSearchClaim(
  personId: string,
  claimUntil: string
) {
  const { error } = await supabaseAdmin
    .from("match_search_state")
    .update({
      search_in_progress_until: null,
      last_search_result: "failed",
      updated_at: new Date().toISOString(),
    })
    .eq("person_id", personId)
    .eq("search_in_progress_until", claimUntil);

  if (error) {
    console.error(
      "Could not release on-demand search claim:",
      error.message
    );
  }
}

async function replyWithCooldown(
  person: ActiveMember,
  metaMessageId: string,
  nextSearchAt: string,
  nowIso: string
): Promise<SearchOutcome> {
  await recordSearchRequest({
    personId: person.id,
    metaMessageId,
    result: "cooldown",
    nextSearchAt,
    createdAt: nowIso,
  });

  await sendServiceText({
    recipientPhone: person.whatsapp_number,
    body:
      "You recently searched for a match. You can search again after " +
      `${formatIstDateTime(nextSearchAt)}.`,
  });

  return {
    result: "cooldown",
    nextSearchAt,
  };
}

async function replyWithSearchInProgress(
  person: ActiveMember,
  metaMessageId: string,
  inProgressUntil: string | null,
  nowIso: string
): Promise<SearchOutcome> {
  await recordSearchRequest({
    personId: person.id,
    metaMessageId,
    result: "search_in_progress",
    nextSearchAt: inProgressUntil,
    createdAt: nowIso,
  });

  await sendServiceText({
    recipientPhone: person.whatsapp_number,
    body:
      "Your search is already in progress. Please wait a moment for the result.",
  });

  return {
    result: "search_in_progress",
    nextSearchAt: inProgressUntil,
  };
}

async function maybeSendMenu(person: ActiveMember) {
  const now = new Date();
  const nowIso = now.toISOString();
  const notBefore = new Date(
    now.getTime() -
      MENU_DEDUPE_HOURS * 60 * 60 * 1000
  ).toISOString();

  const { data: claimed, error } =
    await supabaseAdmin.rpc("claim_match_menu", {
      p_person_id: person.id,
      p_now: nowIso,
      p_not_before: notBefore,
    });

  if (error) {
    throw new Error(error.message);
  }

  if (claimed !== true) {
    return false;
  }

  try {
    await sendOnDemandMenu({
      recipientPhone: person.whatsapp_number,
      recipientName: person.full_name,
    });
    return true;
  } catch (error) {
    // Let a later text open the menu instead of waiting 24 hours.
    await supabaseAdmin
      .from("match_search_state")
      .update({ last_menu_sent_at: null })
      .eq("person_id", person.id)
      .eq("last_menu_sent_at", nowIso);

    throw error;
  }
}

async function runOnDemandSearch(
  person: ActiveMember,
  metaMessageId: string
): Promise<SearchOutcome> {
  const now = new Date();
  const nowIso = now.toISOString();

  const { data: stateData, error: stateError } =
    await supabaseAdmin
      .from("match_search_state")
      .select(
        "next_search_at, search_in_progress_until"
      )
      .eq("person_id", person.id)
      .maybeSingle();

  if (stateError) {
    throw new Error(stateError.message);
  }

  const state = stateData as SearchState | null;

  if (
    state?.next_search_at &&
    new Date(state.next_search_at).getTime() > now.getTime()
  ) {
    return replyWithCooldown(
      person,
      metaMessageId,
      state.next_search_at,
      nowIso
    );
  }

  if (
    state?.search_in_progress_until &&
    new Date(state.search_in_progress_until).getTime() >
      now.getTime()
  ) {
    return replyWithSearchInProgress(
      person,
      metaMessageId,
      state.search_in_progress_until,
      nowIso
    );
  }

  const [{ completePeople }, existingResult] =
    await Promise.all([
      loadMatchingPool(),

      supabaseAdmin
        .from("match_introductions")
        .select(
          "person_a_id, person_b_id, status, created_at, updated_at"
        ),
    ]);

  if (existingResult.error) {
    throw new Error(existingResult.error.message);
  }

  const existingIntroductions =
    (existingResult.data ?? []) as ExistingIntroduction[];

  const reintroductionDays = numericSetting(
    "WEEKLY_REINTRODUCTION_DAYS",
    DEFAULT_REINTRODUCTION_DAYS,
    0
  );

  const eligibility = buildIntroductionEligibility(
    existingIntroductions,
    now,
    reintroductionDays
  );

  const searcher = completePeople.find(
    (candidate) => candidate.id === person.id
  );

  if (!searcher) {
    await recordSearchRequest({
      personId: person.id,
      metaMessageId,
      result: "profile_incomplete",
      createdAt: nowIso,
    });

    await sendServiceText({
      recipientPhone: person.whatsapp_number,
      body:
        "Your profile is not ready for matching yet. Please contact the Jain Match administrator to complete your partner preferences.",
    });

    return { result: "profile_incomplete" };
  }

  if (
    eligibility.peopleWithOpenIntroductions.has(searcher.id)
  ) {
    await recordSearchRequest({
      personId: person.id,
      metaMessageId,
      result: "open_introduction",
      createdAt: nowIso,
    });

    await sendServiceText({
      recipientPhone: person.whatsapp_number,
      body:
        "You already have an introduction in progress. Please respond to it before starting a new search.",
    });

    return { result: "open_introduction" };
  }

  const dailyLimit = numericSetting(
    "ON_DEMAND_DAILY_INTRODUCTION_LIMIT",
    DEFAULT_DAILY_INTRODUCTION_LIMIT,
    1
  );

  const dayStart = new Date(now);
  dayStart.setUTCHours(0, 0, 0, 0);

  const {
    count: onDemandToday,
    error: countError,
  } = await supabaseAdmin
    .from("match_introductions")
    .select("id", { count: "exact", head: true })
    .eq("source", "on_demand")
    .gte("created_at", dayStart.toISOString());

  if (countError) {
    throw new Error(countError.message);
  }

  if ((onDemandToday ?? 0) >= dailyLimit) {
    await recordSearchRequest({
      personId: person.id,
      metaMessageId,
      result: "daily_cap",
      createdAt: nowIso,
    });

    await sendServiceText({
      recipientPhone: person.whatsapp_number,
      body:
        "Today's on-demand matching limit has been reached. Please try again tomorrow, or wait for the weekly matching run.",
    });

    return { result: "daily_cap" };
  }

  const cooldownDays = numericSetting(
    "ON_DEMAND_SEARCH_COOLDOWN_DAYS",
    DEFAULT_SEARCH_COOLDOWN_DAYS,
    1
  );

  const claimUntil = new Date(
    now.getTime() + SEARCH_CLAIM_SECONDS * 1000
  ).toISOString();

  const { data: claimData, error: claimError } =
    await supabaseAdmin
      .rpc("claim_match_search", {
        p_person_id: person.id,
        p_now: nowIso,
        p_claim_until: claimUntil,
      })
      .single();

  if (claimError) {
    throw new Error(claimError.message);
  }

  const claim = claimData as unknown as SearchClaim;

  if (!claim.claimed) {
    if (
      claim.next_search_at &&
      new Date(claim.next_search_at).getTime() >
        now.getTime()
    ) {
      return replyWithCooldown(
        person,
        metaMessageId,
        claim.next_search_at,
        nowIso
      );
    }

    const inProgressUntil =
      claim.search_in_progress_until &&
      new Date(claim.search_in_progress_until).getTime() >
        now.getTime()
        ? claim.search_in_progress_until
        : null;

    return replyWithSearchInProgress(
      person,
      metaMessageId,
      inProgressUntil,
      nowIso
    );
  }

  try {
    const candidatePairs =
      findMutualPairCandidates(completePeople);

    const selectedPair = candidatePairs.find((pair) => {
      if (
        pair.personA.id !== searcher.id &&
        pair.personB.id !== searcher.id
      ) {
        return false;
      }

      const key = pairKey(pair.personA.id, pair.personB.id);

      if (
        eligibility.permanentlyBlockedPairs.has(key) ||
        eligibility.cooldownBlockedPairs.has(key)
      ) {
        return false;
      }

      return (
        !eligibility.peopleWithOpenIntroductions.has(
          pair.personA.id
        ) &&
        !eligibility.peopleWithOpenIntroductions.has(
          pair.personB.id
        )
      );
    });

    if (!selectedPair) {
      const nextSearchAt = new Date(
        now.getTime() +
          cooldownDays * 24 * 60 * 60 * 1000
      ).toISOString();

      const { error: updateError } = await supabaseAdmin
        .from("match_search_state")
        .update({
          next_search_at: nextSearchAt,
          search_in_progress_until: null,
          last_search_result: "no_match",
          updated_at: new Date().toISOString(),
        })
        .eq("person_id", person.id)
        .eq("search_in_progress_until", claimUntil);

      if (updateError) {
        throw new Error(updateError.message);
      }

      await recordSearchRequest({
        personId: person.id,
        metaMessageId,
        result: "no_match",
        nextSearchAt,
        createdAt: nowIso,
      });

      await sendServiceText({
        recipientPhone: person.whatsapp_number,
        body:
          "No new mutual match is available right now. You can search again after " +
          `${formatIstDateTime(nextSearchAt)}. ` +
          "You will remain eligible for the weekly matching run.",
      });

      return {
        result: "no_match",
        nextSearchAt,
      };
    }

    const creation = await createIntroductionForPair({
      personA: selectedPair.personA,
      personB: selectedPair.personB,
      matchScore: selectedPair.score,
      source: "on_demand",
      dailyLimit,
    });

    if (!creation.created) {
      const { error: failedUpdateError } =
        await supabaseAdmin
          .from("match_search_state")
          .update({
            next_search_at: null,
            search_in_progress_until: null,
            last_search_result: "failed",
            updated_at: new Date().toISOString(),
          })
          .eq("person_id", person.id)
          .eq("search_in_progress_until", claimUntil);

      if (failedUpdateError) {
        throw new Error(failedUpdateError.message);
      }

      if (creation.reason === "daily_cap") {
        await recordSearchRequest({
          personId: person.id,
          metaMessageId,
          result: "daily_cap",
          errorMessage: creation.error,
          createdAt: nowIso,
        });

        await sendServiceText({
          recipientPhone: person.whatsapp_number,
          body:
            "Today's on-demand matching limit has been reached. Please try again tomorrow, or wait for the weekly matching run.",
        });

        return {
          result: "daily_cap",
          error: creation.error,
        };
      }

      if (creation.reason === "open_introduction") {
        await recordSearchRequest({
          personId: person.id,
          metaMessageId,
          result: "open_introduction",
          errorMessage: creation.error,
          createdAt: nowIso,
        });

        await sendServiceText({
          recipientPhone: person.whatsapp_number,
          body:
            "An introduction is already in progress for one of the profiles. Please try again later.",
        });

        return {
          result: "open_introduction",
          error: creation.error,
        };
      }

      await recordSearchRequest({
        personId: person.id,
        metaMessageId,
        result: "failed",
        errorMessage: creation.error,
        createdAt: nowIso,
      });

      await sendServiceText({
        recipientPhone: person.whatsapp_number,
        body:
          "We could not start a new introduction right now. Please try again later.",
      });

      console.error(
        "On-demand introduction creation failed:",
        creation.error
      );

      return {
        result: "failed",
        error: creation.error,
      };
    }

    const matchedPerson =
      selectedPair.personA.id === searcher.id
        ? selectedPair.personB
        : selectedPair.personA;

    const deliveryError =
      [
        creation.delivery.combinedError,
        creation.delivery.persistenceError,
      ]
        .filter(Boolean)
        .join(" | ") || null;

    const { error: updateError } = await supabaseAdmin
      .from("match_search_state")
      .update({
        next_search_at: null,
        search_in_progress_until: null,
        last_search_result: "matched",
        updated_at: new Date().toISOString(),
      })
      .eq("person_id", person.id)
      .eq("search_in_progress_until", claimUntil);

    if (updateError) {
      throw new Error(updateError.message);
    }

    await recordSearchRequest({
      personId: person.id,
      metaMessageId,
      result: "matched",
      matchedPersonId: matchedPerson.id,
      introductionId: creation.introductionId,
      errorMessage: deliveryError,
      createdAt: nowIso,
    });

    return {
      result: "matched",
      introductionId: creation.introductionId,
      matchedPersonId: matchedPerson.id,
      error: deliveryError,
    };
  } catch (error) {
    await releaseSearchClaim(person.id, claimUntil);
    throw error;
  }
}

export function parseOnDemandAction(
  payload: string | undefined
): "search" | "help" | null {
  if (payload === ON_DEMAND_SEARCH_PAYLOAD) {
    return "search";
  }

  if (payload === ON_DEMAND_HELP_PAYLOAD) {
    return "help";
  }

  return null;
}

export async function handleIncomingMemberMessage({
  metaMessageId,
  senderPhone,
}: {
  metaMessageId?: string;
  senderPhone?: string;
}) {
  if (!metaMessageId || !senderPhone) {
    console.warn(
      "WhatsApp inbound message ignored: missing message ID or sender."
    );
    return;
  }

  const person = await findActiveMemberByPhone(senderPhone);

  if (!person) {
    console.warn(
      "WhatsApp inbound message ignored: sender is not an active member."
    );
    return;
  }

  const claimed = await claimInboundEvent(
    metaMessageId,
    person.id,
    "menu"
  );

  if (!claimed) {
    return;
  }

  try {
    await maybeSendMenu(person);
    await completeInboundEvent(metaMessageId, "processed");
  } catch (error) {
    await completeInboundEvent(
      metaMessageId,
      "failed",
      errorText(error)
    );
    throw error;
  }
}

export async function handleOnDemandMenuReply({
  metaMessageId,
  senderPhone,
  payload,
}: {
  metaMessageId?: string;
  senderPhone?: string;
  payload: string;
}) {
  const action = parseOnDemandAction(payload);

  if (!action) {
    return;
  }

  if (!metaMessageId || !senderPhone) {
    console.warn(
      "WhatsApp menu reply ignored: missing message ID or sender."
    );
    return;
  }

  const person = await findActiveMemberByPhone(senderPhone);

  if (!person) {
    console.warn(
      "WhatsApp menu reply ignored: sender is not an active member."
    );
    return;
  }

  const claimed = await claimInboundEvent(
    metaMessageId,
    person.id,
    action
  );

  if (!claimed) {
    return;
  }

  try {
    if (action === "help") {
      await sendServiceText({
        recipientPhone: person.whatsapp_number,
        body: buildHelpMessage(),
      });

      await completeInboundEvent(metaMessageId, "processed");
      return;
    }

    const outcome = await runOnDemandSearch(
      person,
      metaMessageId
    );

    await completeInboundEvent(
      metaMessageId,
      outcome.result === "failed" ? "failed" : "processed",
      outcome.error ?? null
    );
  } catch (error) {
    await completeInboundEvent(
      metaMessageId,
      "failed",
      errorText(error)
    );
    throw error;
  }
}
