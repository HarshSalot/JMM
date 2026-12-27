export type ExistingIntroduction = {
  person_a_id: string;
  person_b_id: string;
  status: string;
  created_at: string;
  updated_at: string | null;
};

/**
 * Statuses that represent an unfinished introduction for a person.
 * A member with one of these cannot be placed in another new
 * introduction, whether weekly or on-demand.
 */
export const OPEN_INTRODUCTION_STATUSES = new Set([
  "sending",
  "pending",
  "send_failed",
]);

const PERMANENT_PAIR_BLOCK_STATUSES = new Set([
  "sending",
  "pending",
  "mutual_yes",
]);

const COOLDOWN_PAIR_BLOCK_STATUSES = new Set([
  "declined",
  "expired",
  "send_failed",
]);

export type IntroductionEligibility = {
  permanentlyBlockedPairs: ReadonlySet<string>;
  cooldownBlockedPairs: ReadonlySet<string>;
  peopleWithOpenIntroductions: ReadonlySet<string>;
};

export function pairKey(
  firstPersonId: string,
  secondPersonId: string
) {
  return [firstPersonId, secondPersonId].sort().join(":");
}

/**
 * Builds the shared exclusion rules used by both weekly matching and
 * on-demand search:
 *
 * - sending, pending, and mutual_yes pairs are permanently blocked.
 * - declined, expired, and send_failed pairs are blocked for the
 *   configured reintroduction cooldown.
 * - any person with an open introduction (sending, pending, or
 *   send_failed) is blocked from receiving another new introduction.
 */
export function buildIntroductionEligibility(
  existingIntroductions: ExistingIntroduction[],
  now = new Date(),
  reintroductionDays = 90
): IntroductionEligibility {
  const permanentlyBlockedPairs = new Set<string>();
  const cooldownBlockedPairs = new Set<string>();
  const peopleWithOpenIntroductions = new Set<string>();

  const cooldownCutoff =
    now.getTime() -
    reintroductionDays * 24 * 60 * 60 * 1000;

  for (const introduction of existingIntroductions) {
    const key = pairKey(
      introduction.person_a_id,
      introduction.person_b_id
    );

    if (OPEN_INTRODUCTION_STATUSES.has(introduction.status)) {
      peopleWithOpenIntroductions.add(introduction.person_a_id);
      peopleWithOpenIntroductions.add(introduction.person_b_id);
    }

    if (
      PERMANENT_PAIR_BLOCK_STATUSES.has(introduction.status)
    ) {
      permanentlyBlockedPairs.add(key);
      continue;
    }

    if (COOLDOWN_PAIR_BLOCK_STATUSES.has(introduction.status)) {
      const lastActivity = new Date(
        introduction.updated_at || introduction.created_at
      ).getTime();

      if (lastActivity >= cooldownCutoff) {
        cooldownBlockedPairs.add(key);
      }
    }
  }

  return {
    permanentlyBlockedPairs,
    cooldownBlockedPairs,
    peopleWithOpenIntroductions,
  };
}
