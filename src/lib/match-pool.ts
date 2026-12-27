import "server-only";

import {
  type PartnerPreference,
  type PersonWithPreference,
} from "@/lib/matching";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type MatchablePerson = PersonWithPreference & {
  whatsapp_number: string;
};

type MatchableProfile = Omit<MatchablePerson, "preferences">;

/**
 * Loads every active profile that has partner preferences, plus the
 * number of unordered pairs considered by the matching functions.
 * Weekly and on-demand matching both use this pool.
 */
export async function loadMatchingPool(): Promise<{
  completePeople: MatchablePerson[];
  pairsEvaluated: number;
}> {
  const [profilesResult, preferencesResult] = await Promise.all([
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

  const profiles = (profilesResult.data ?? []) as MatchableProfile[];
  const preferences = (preferencesResult.data ??
    []) as PartnerPreference[];

  const preferencesByPerson = new Map(
    preferences.map((preference) => [
      preference.person_id,
      preference,
    ])
  );

  const completePeople: MatchablePerson[] = profiles.flatMap(
    (profile) => {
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
    }
  );

  return {
    completePeople,
    pairsEvaluated:
      (completePeople.length * (completePeople.length - 1)) / 2,
  };
}
