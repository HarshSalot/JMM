import "server-only";

import { createBiodataLink } from "@/lib/biodata-links";
import { calculateAge } from "@/lib/matching";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  consentBiodataButtonIndex,
  sendConsentRequest,
} from "@/lib/whatsapp";

export type ConsentPerson = {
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
};

export type IntroductionDeliveryResult = {
  personAMessageId: string | null;
  personBMessageId: string | null;
  bothSent: boolean;
  combinedError: string;
  sentAt: string;
  messagesSent: number;
  messagesFailed: number;
  persistenceError: string | null;
};

export function last4(phone: string) {
  return phone.replace(/\D/g, "").slice(-4);
}

export function consentTemplateName() {
  return (
    process.env.WHATSAPP_CONSENT_TEMPLATE_NAME ??
    "jain_match_consent"
  );
}

export function contactTemplateName() {
  return (
    process.env.WHATSAPP_CONTACT_TEMPLATE_NAME ??
    "jain_match_contact_share"
  );
}

function resultMessageId(
  result: PromiseSettledResult<{ messageId: string }>
) {
  return result.status === "fulfilled"
    ? result.value.messageId
    : null;
}

function resultError(
  result: PromiseSettledResult<{ messageId: string }>
) {
  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error
    ? result.reason.message
    : "Unknown WhatsApp API error";
}

/**
 * Sends the consent request template to both parties of a newly created
 * introduction, then records the outcome on the introduction and in the
 * WhatsApp message log.
 */
export async function deliverIntroductionConsent(
  introductionId: string,
  personA: ConsentPerson,
  personB: ConsentPerson,
  matchScore: number
): Promise<IntroductionDeliveryResult> {
  const deliveries = [
    {
      party: "a" as const,
      recipient: personA,
      candidate: personB,
    },
    {
      party: "b" as const,
      recipient: personB,
      candidate: personA,
    },
  ];

  const results = await Promise.allSettled(
    deliveries.map(async ({ party, recipient, candidate }) => {
      const biodataEnabled = Boolean(
        consentBiodataButtonIndex()
      );

      const link = biodataEnabled
        ? await createBiodataLink({
            introductionId,
            viewerPersonId: recipient.id,
            candidatePersonId: candidate.id,
          })
        : null;

      return sendConsentRequest({
        recipientPhone: recipient.whatsapp_number,
        recipientName: recipient.full_name,
        candidateName: candidate.full_name,
        candidateProfileCode: candidate.profile_code,
        candidateAge: calculateAge(candidate.date_of_birth),
        candidateEducation: candidate.education_detail,
        candidateJob: candidate.job_title,
        candidateLocation: `${candidate.city}, ${candidate.country}`,
        candidateDiet: candidate.diet,
        matchScore,
        introductionId,
        party,
        biodataToken: link?.token ?? null,
      });
    })
  );

  const personAResult = results[0];
  const personBResult = results[1];

  const personAMessageId = resultMessageId(personAResult);
  const personBMessageId = resultMessageId(personBResult);

  const personAError = resultError(personAResult);
  const personBError = resultError(personBResult);

  const bothSent =
    personAResult.status === "fulfilled" &&
    personBResult.status === "fulfilled";

  const combinedError = [personAError, personBError]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 1000);

  const sentAt = new Date().toISOString();

  const { error: updateError } = await supabaseAdmin
    .from("match_introductions")
    .update({
      status: bothSent ? "pending" : "send_failed",
      person_a_message_id: personAMessageId,
      person_b_message_id: personBMessageId,
      sent_at: bothSent ? sentAt : null,
      send_error: combinedError || null,
    })
    .eq("id", introductionId);

  const templateName = consentTemplateName();

  const { error: logError } = await supabaseAdmin
    .from("whatsapp_message_logs")
    .insert([
      {
        introduction_id: introductionId,
        recipient_person_id: personA.id,
        candidate_person_id: personB.id,
        match_score: matchScore,
        status:
          personAResult.status === "fulfilled" ? "sent" : "failed",
        template_name: templateName,
        recipient_phone_last4: last4(personA.whatsapp_number),
        meta_message_id: personAMessageId,
        error_message: personAError?.slice(0, 1000) ?? null,
        sent_at:
          personAResult.status === "fulfilled" ? sentAt : null,
      },
      {
        introduction_id: introductionId,
        recipient_person_id: personB.id,
        candidate_person_id: personA.id,
        match_score: matchScore,
        status:
          personBResult.status === "fulfilled" ? "sent" : "failed",
        template_name: templateName,
        recipient_phone_last4: last4(personB.whatsapp_number),
        meta_message_id: personBMessageId,
        error_message: personBError?.slice(0, 1000) ?? null,
        sent_at:
          personBResult.status === "fulfilled" ? sentAt : null,
      },
    ]);

  return {
    personAMessageId,
    personBMessageId,
    bothSent,
    combinedError,
    sentAt,
    messagesSent: results.filter(
      (result) => result.status === "fulfilled"
    ).length,
    messagesFailed: results.filter(
      (result) => result.status === "rejected"
    ).length,
    persistenceError: updateError?.message ?? logError?.message ?? null,
  };
}
