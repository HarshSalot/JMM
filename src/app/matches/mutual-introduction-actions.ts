"use server";

import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendConsentRequest } from "@/lib/whatsapp";

type Person = {
  id: string;
  profile_code: string;
  full_name: string;
  date_of_birth: string;
  education_detail: string;
  job_title: string;
  city: string;
  country: string;
  diet: string;
  whatsapp_number: string;
  active: boolean;
};

function getAge(dateOfBirth: string) {
  const today = new Date();
  const birthDate = new Date(`${dateOfBirth}T00:00:00Z`);

  let age =
    today.getUTCFullYear() - birthDate.getUTCFullYear();

  const birthdayPassed =
    today.getUTCMonth() > birthDate.getUTCMonth() ||
    (today.getUTCMonth() === birthDate.getUTCMonth() &&
      today.getUTCDate() >= birthDate.getUTCDate());

  if (!birthdayPassed) {
    age -= 1;
  }

  return age;
}

function errorMessage(
  result: PromiseSettledResult<{ messageId: string }>,
) {
  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error
    ? result.reason.message
    : "Unknown WhatsApp API error";
}

function last4(phone: string) {
  return phone.replace(/\D/g, "").slice(-4);
}

export async function createMutualIntroduction(
  personAId: string,
  personBId: string,
  matchScore: number,
  formData: FormData,
) {
  void formData;

  const returnUrl =
    `/matches?personId=${encodeURIComponent(personAId)}`;

  if (personAId === personBId) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "A person cannot be matched with themselves.",
      )}`,
    );
  }

  const normalizedScore = Number(matchScore);

  if (
    !Number.isInteger(normalizedScore) ||
    normalizedScore < 0 ||
    normalizedScore > 100
  ) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "The match score is invalid.",
      )}`,
    );
  }

  const { data, error } = await supabaseAdmin
    .from("persons")
    .select(
      `
        id,
        profile_code,
        full_name,
        date_of_birth,
        education_detail,
        job_title,
        city,
        country,
        diet,
        whatsapp_number,
        active
      `,
    )
    .in("id", [personAId, personBId]);

  if (error) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        error.message,
      )}`,
    );
  }

  const people = (data ?? []) as Person[];
  const personA = people.find((person) => person.id === personAId);
  const personB = people.find((person) => person.id === personBId);

  if (!personA || !personB) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "One of the selected profiles could not be found.",
      )}`,
    );
  }

  if (!personA.active || !personB.active) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "Both profiles must be active.",
      )}`,
    );
  }

  const { data: introduction, error: introductionError } =
    await supabaseAdmin
      .from("match_introductions")
      .insert({
        person_a_id: personA.id,
        person_b_id: personB.id,
        match_score: normalizedScore,
        status: "sending",
      })
      .select("id")
      .single();

  if (introductionError || !introduction) {
    const duplicate =
      introductionError?.code === "23505";

    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        duplicate
          ? "An active introduction already exists for these two people."
          : introductionError?.message ??
              "Could not create the introduction.",
      )}`,
    );
  }

  const sendResults = await Promise.allSettled([
    sendConsentRequest({
      recipientPhone: personA.whatsapp_number,
      recipientName: personA.full_name,
      candidateName: personB.full_name,
      candidateProfileCode: personB.profile_code,
      candidateAge: getAge(personB.date_of_birth),
      candidateEducation: personB.education_detail,
      candidateJob: personB.job_title,
      candidateLocation: `${personB.city}, ${personB.country}`,
      candidateDiet: personB.diet,
      matchScore: normalizedScore,
      introductionId: introduction.id,
      party: "a",
    }),

    sendConsentRequest({
      recipientPhone: personB.whatsapp_number,
      recipientName: personB.full_name,
      candidateName: personA.full_name,
      candidateProfileCode: personA.profile_code,
      candidateAge: getAge(personA.date_of_birth),
      candidateEducation: personA.education_detail,
      candidateJob: personA.job_title,
      candidateLocation: `${personA.city}, ${personA.country}`,
      candidateDiet: personA.diet,
      matchScore: normalizedScore,
      introductionId: introduction.id,
      party: "b",
    }),
  ]);

  const personAResult = sendResults[0];
  const personBResult = sendResults[1];

  const personAMessageId =
    personAResult.status === "fulfilled"
      ? personAResult.value.messageId
      : null;

  const personBMessageId =
    personBResult.status === "fulfilled"
      ? personBResult.value.messageId
      : null;

  const personAError = errorMessage(personAResult);
  const personBError = errorMessage(personBResult);

  const bothSent =
    personAResult.status === "fulfilled" &&
    personBResult.status === "fulfilled";

  const combinedError = [personAError, personBError]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 1000);

  const now = new Date().toISOString();

  const { error: updateError } = await supabaseAdmin
    .from("match_introductions")
    .update({
      status: bothSent ? "pending" : "send_failed",
      person_a_message_id: personAMessageId,
      person_b_message_id: personBMessageId,
      sent_at: bothSent ? now : null,
      send_error: combinedError || null,
    })
    .eq("id", introduction.id);

  const templateName =
    process.env.WHATSAPP_CONSENT_TEMPLATE_NAME ??
    "jain_match_consent";

  await supabaseAdmin.from("whatsapp_message_logs").insert([
    {
      introduction_id: introduction.id,
      recipient_person_id: personA.id,
      candidate_person_id: personB.id,
      match_score: normalizedScore,
      status:
        personAResult.status === "fulfilled"
          ? "sent"
          : "failed",
      template_name: templateName,
      recipient_phone_last4: last4(
        personA.whatsapp_number,
      ),
      meta_message_id: personAMessageId,
      error_message: personAError?.slice(0, 1000) ?? null,
      sent_at:
        personAResult.status === "fulfilled" ? now : null,
    },
    {
      introduction_id: introduction.id,
      recipient_person_id: personB.id,
      candidate_person_id: personA.id,
      match_score: normalizedScore,
      status:
        personBResult.status === "fulfilled"
          ? "sent"
          : "failed",
      template_name: templateName,
      recipient_phone_last4: last4(
        personB.whatsapp_number,
      ),
      meta_message_id: personBMessageId,
      error_message: personBError?.slice(0, 1000) ?? null,
      sent_at:
        personBResult.status === "fulfilled" ? now : null,
    },
  ]);

  if (updateError) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        "The messages may have been sent, but the introduction record could not be updated. Do not resend.",
      )}`,
    );
  }

  if (!bothSent) {
    redirect(
      `${returnUrl}&error=${encodeURIComponent(
        `Introduction created, but one or both messages failed: ${
          combinedError || "Unknown WhatsApp error"
        }`,
      )}`,
    );
  }

  redirect(
    `${returnUrl}&message=${encodeURIComponent(
      "Consent requests were sent to both people.",
    )}`,
  );
}