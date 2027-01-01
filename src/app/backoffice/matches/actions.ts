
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
    `/backoffice/matches?personId=${encodeURIComponent(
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

  const selectedCandidate = selectedMatch.candidate;

  // Validate recipient WhatsApp number.
  if (!selectedPerson.whatsapp_number) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "The recipient WhatsApp number is missing."
      )}`
    );
  }

  // STEP 5A: Check whether this candidate
  // was already sent within the last 7 days.

  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const {
    data: recentSend,
    error: recentSendError,
  } = await supabaseAdmin
    .from("whatsapp_message_logs")
    .select("id, created_at")
    .eq("recipient_person_id", selectedPerson.id)
    .eq("candidate_person_id", selectedCandidate.id)
    .eq("status", "sent")
    .gte("created_at", sevenDaysAgo)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (recentSendError) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        `Could not check message history: ${recentSendError.message}`
      )}`
    );
  }

  if (recentSend) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "This candidate was already sent to this person within the last 7 days."
      )}`
    );
  }

  // STEP 5B: Validate and partially mask phone number.

  const phoneDigits =
    selectedPerson.whatsapp_number.replace(/\D/g, "");

  const phoneLast4 = phoneDigits.slice(-4);

  if (phoneLast4.length !== 4) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "The recipient WhatsApp number is invalid."
      )}`
    );
  }

  // STEP 5C: Create pending message log.

  const templateName =
    process.env.WHATSAPP_TEMPLATE_NAME ??
    "jain_match_recommendation";

  const {
    data: messageLog,
    error: messageLogError,
  } = await supabaseAdmin
    .from("whatsapp_message_logs")
    .insert({
      recipient_person_id: selectedPerson.id,
      candidate_person_id: selectedCandidate.id,
      match_score: selectedMatch.score,
      status: "pending",
      template_name: templateName,
      recipient_phone_last4: phoneLast4,
    })
    .select("id")
    .single();

  if (messageLogError || !messageLog) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        `Could not create message log: ${
          messageLogError?.message ?? "Unknown database error"
        }`
      )}`
    );
  }

  // STEP 5D: Send WhatsApp recommendation.

  let metaMessageId: string;

  try {
    const sendResult = await sendMatchRecommendation({
      recipientPhone: selectedPerson.whatsapp_number,
      recipientName: selectedPerson.full_name,
      candidate: selectedCandidate,
      score: selectedMatch.score,
    });

    metaMessageId = sendResult.messageId;

  } catch (error) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Unknown WhatsApp API error";

    await supabaseAdmin
      .from("whatsapp_message_logs")
      .update({
        status: "failed",
        error_message: errorMessage.slice(0, 1000),
      })
      .eq("id", messageLog.id);

    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        errorMessage
      )}`
    );
  }

  // STEP 5E: Update log after successful API response.

  const { error: updateLogError } =
    await supabaseAdmin
      .from("whatsapp_message_logs")
      .update({
        status: "sent",
        meta_message_id: metaMessageId,
        sent_at: new Date().toISOString(),
        error_message: null,
      })
      .eq("id", messageLog.id);

  if (updateLogError) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "WhatsApp accepted the message, but the message log could not be updated. Do not resend it."
      )}`
    );
  }

  // Refresh matches page.

  revalidatePath("/backoffice/matches");

  // STEP 5F: Success message.

  const shortMessageId =
    metaMessageId.length > 12
      ? metaMessageId.slice(-12)
      : metaMessageId;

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
