"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  findMutualMatches,
  type MatchPerson,
  type PartnerPreference,
  type PersonWithPreference,
} from "@/lib/matching";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendMatchRecommendation } from "@/lib/whatsapp";

type PersonWithPhone = MatchPerson & {
  whatsapp_number: string;
};

type CompletePerson = PersonWithPhone & {
  preferences: PartnerPreference;
};

export async function sendRecommendation(
  formData: FormData
): Promise<void> {
  const selectedPersonId = requiredText(
    formData,
    "selectedPersonId"
  );

  const candidateId = requiredText(
    formData,
    "candidateId"
  );

  const matchesPage =
    `/matches?personId=${encodeURIComponent(
      selectedPersonId
    )}`;

  const [profilesResult, preferencesResult] =
    await Promise.all([
      supabaseAdmin
        .from("persons")
        .select(
          "id, profile_code, full_name, gender, date_of_birth, height_cm, diet, education_level, education_rank, education_detail, job_title, city, state_province, country, whatsapp_number, willing_to_relocate, active"
        )
        .eq("active", true),

      supabaseAdmin
        .from("partner_preferences")
        .select(
          "person_id, preferred_gender, min_age, max_age, min_height_cm, max_height_cm, accepted_diets, minimum_education_rank, accepted_countries, accepted_cities"
        ),
    ]);

  const databaseError =
    profilesResult.error ?? preferencesResult.error;

  if (databaseError) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        databaseError.message
      )}`
    );
  }

  const profiles =
    (profilesResult.data ?? []) as PersonWithPhone[];

  const preferences =
    (preferencesResult.data ?? []) as PartnerPreference[];

  const preferencesByPerson = new Map(
    preferences.map((preference) => [
      preference.person_id,
      preference,
    ])
  );

  const completePeople: CompletePerson[] =
    profiles.flatMap((profile) => {
      const preference = preferencesByPerson.get(
        profile.id
      );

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

  const selectedPerson = completePeople.find(
    (person) => person.id === selectedPersonId
  );

  if (!selectedPerson) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "Person A was not found or is inactive."
      )}`
    );
  }

  const mutualMatches = findMutualMatches(
    selectedPerson,
    completePeople as PersonWithPreference[]
  );

  const selectedMatch = mutualMatches.find(
    (match) => match.candidate.id === candidateId
  );

  if (!selectedMatch) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "The selected candidate is no longer a valid mutual match."
      )}`
    );
  }

  let messageId: string;

  try {
    const result = await sendMatchRecommendation({
      recipientPhone: selectedPerson.whatsapp_number,
      recipientName: selectedPerson.full_name,
      candidate: selectedMatch.candidate,
      score: selectedMatch.score,
    });

    messageId = result.messageId;
  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "WhatsApp sending failed.";

    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        errorMessage
      )}`
    );
  }

  revalidatePath("/matches");

  const shortMessageId =
    messageId.length > 12
      ? messageId.slice(-12)
      : messageId;

  redirect(
    `${matchesPage}&message=${encodeURIComponent(
      `Recommendation sent successfully. Message reference: ${shortMessageId}`
    )}`
  );
}

function requiredText(
  formData: FormData,
  field: string
): string {
  const value = String(formData.get(field) ?? "").trim();

  if (!value) {
    throw new Error(`${field} is required.`);
  }

  return value;
}