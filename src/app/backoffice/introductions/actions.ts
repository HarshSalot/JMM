"use server";

import { redirect } from "next/navigation";
import { createBiodataLink } from "@/lib/biodata-links";
import { calculateAge } from "@/lib/matching";
import {
  consentTemplateName,
  contactTemplateName,
  last4,
} from "@/lib/introduction-delivery";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  consentBiodataButtonIndex,
  sendConsentRequest,
  sendContactShare,
} from "@/lib/whatsapp";

const MAX_RETRIES = 3;
const INTRODUCTIONS_PAGE = "/backoffice/introductions";

type IntroductionRecord = {
  id: string;
  person_a_id: string;
  person_b_id: string;
  match_score: number;
  status: string;
  person_a_response: string;
  person_b_response: string;
  person_a_message_id: string | null;
  person_b_message_id: string | null;
  person_a_contact_message_id: string | null;
  person_b_contact_message_id: string | null;
  sent_at: string | null;
  contacts_shared_at: string | null;
  consent_retry_count: number;
  contact_retry_count: number;
  expires_at: string;
};

type RetryPerson = {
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

function redirectWithError(message: string): never {
  redirect(
    `${INTRODUCTIONS_PAGE}?error=${encodeURIComponent(message)}`
  );
}

function redirectWithMessage(message: string): never {
  redirect(
    `${INTRODUCTIONS_PAGE}?message=${encodeURIComponent(message)}`
  );
}

function errorText(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Unknown WhatsApp API error";
}

export async function retryConsent(
  introductionId: string,
  formData: FormData
): Promise<void> {
  void formData;

  const { data, error } = await supabaseAdmin
    .from("match_introductions")
    .select(
      "id, person_a_id, person_b_id, match_score, status, person_a_message_id, person_b_message_id, sent_at, expires_at, consent_retry_count"
    )
    .eq("id", introductionId)
    .maybeSingle();

  if (error) {
    redirectWithError(error.message);
  }

  if (!data) {
    redirectWithError("Introduction not found.");
  }

  const introduction = data as IntroductionRecord;

  if (introduction.status !== "send_failed") {
    redirectWithError(
      "Only introductions whose initial consent send failed can be retried."
    );
  }

  if (
    new Date(introduction.expires_at).getTime() < Date.now()
  ) {
    await supabaseAdmin
      .from("match_introductions")
      .update({
        status: "expired",
      })
      .eq("id", introduction.id)
      .eq("status", "send_failed");

    redirectWithError("This introduction has expired.");
  }

  if (introduction.consent_retry_count >= MAX_RETRIES) {
    redirectWithError(
      `Consent retry limit reached (${MAX_RETRIES} attempts).`
    );
  }

  const { data: peopleData, error: peopleError } =
    await supabaseAdmin
      .from("persons")
      .select(
        "id, profile_code, full_name, date_of_birth, education_detail, job_title, city, country, diet, whatsapp_number"
      )
      .in("id", [
        introduction.person_a_id,
        introduction.person_b_id,
      ]);

  if (peopleError) {
    redirectWithError(peopleError.message);
  }

  const people = (peopleData ?? []) as RetryPerson[];
  const personA = people.find(
    (person) => person.id === introduction.person_a_id
  );
  const personB = people.find(
    (person) => person.id === introduction.person_b_id
  );

  if (!personA || !personB) {
    redirectWithError(
      "One of the introduction profiles no longer exists."
    );
  }

  const needsPersonA = !introduction.person_a_message_id;
  const needsPersonB = !introduction.person_b_message_id;
  const retryAt = new Date().toISOString();

  if (!needsPersonA && !needsPersonB) {
    const { error: promoteError } = await supabaseAdmin
      .from("match_introductions")
      .update({
        status: "pending",
        sent_at: introduction.sent_at ?? retryAt,
        send_error: null,
      })
      .eq("id", introduction.id)
      .eq("status", "send_failed");

    if (promoteError) {
      redirectWithError(promoteError.message);
    }

    redirectWithMessage(
      "Both consent messages already have message IDs. The introduction is pending."
    );
  }

  const { data: claimed, error: claimError } =
    await supabaseAdmin
      .from("match_introductions")
      .update({
        consent_retry_count:
          introduction.consent_retry_count + 1,
        last_retry_at: retryAt,
      })
      .eq("id", introduction.id)
      .eq("status", "send_failed")
      .eq(
        "consent_retry_count",
        introduction.consent_retry_count
      )
      .select("id")
      .maybeSingle();

  if (claimError) {
    redirectWithError(claimError.message);
  }

  if (!claimed) {
    redirectWithError(
      "This retry is already in progress or the introduction changed. Refresh and check the record."
    );
  }

  const tasks: Array<{
    party: "a" | "b";
    recipient: RetryPerson;
    candidate: RetryPerson;
  }> = [];

  if (needsPersonA) {
    tasks.push({
      party: "a",
      recipient: personA,
      candidate: personB,
    });
  }

  if (needsPersonB) {
    tasks.push({
      party: "b",
      recipient: personB,
      candidate: personA,
    });
  }

  const results = await Promise.allSettled(
    tasks.map(async (task) => {
      // Each retry uses a fresh 7-day link for the side being sent.
      const biodataEnabled = Boolean(
        consentBiodataButtonIndex()
      );

      const link = biodataEnabled
        ? await createBiodataLink({
            introductionId: introduction.id,
            viewerPersonId: task.recipient.id,
            candidatePersonId: task.candidate.id,
          })
        : null;

      return sendConsentRequest({
        recipientPhone: task.recipient.whatsapp_number,
        recipientName: task.recipient.full_name,
        candidateName: task.candidate.full_name,
        candidateProfileCode: task.candidate.profile_code,
        candidateAge: calculateAge(
          task.candidate.date_of_birth
        ),
        candidateEducation: task.candidate.education_detail,
        candidateJob: task.candidate.job_title,
        candidateLocation: `${task.candidate.city}, ${task.candidate.country}`,
        candidateDiet: task.candidate.diet,
        matchScore: introduction.match_score,
        introductionId: introduction.id,
        party: task.party,
        biodataToken: link?.token ?? null,
      });
    })
  );

  let personAMessageId = introduction.person_a_message_id;
  let personBMessageId = introduction.person_b_message_id;
  const errors: string[] = [];
  const logs: Array<Record<string, unknown>> = [];
  const templateName = consentTemplateName();

  results.forEach((result, index) => {
    const task = tasks[index];
    const resultError =
      result.status === "rejected"
        ? errorText(result.reason)
        : null;

    if (result.status === "fulfilled") {
      if (task.party === "a") {
        personAMessageId = result.value.messageId;
      } else {
        personBMessageId = result.value.messageId;
      }
    } else if (resultError) {
      errors.push(
        `${task.recipient.full_name}: ${resultError}`
      );
    }

    logs.push({
      introduction_id: introduction.id,
      recipient_person_id: task.recipient.id,
      candidate_person_id: task.candidate.id,
      match_score: introduction.match_score,
      status:
        result.status === "fulfilled" ? "sent" : "failed",
      template_name: templateName,
      recipient_phone_last4: last4(
        task.recipient.whatsapp_number
      ),
      meta_message_id:
        result.status === "fulfilled"
          ? result.value.messageId
          : null,
      error_message: resultError?.slice(0, 1000) ?? null,
      sent_at: retryAt,
    });
  });

  const bothDelivered = Boolean(
    personAMessageId && personBMessageId
  );
  const combinedError = errors.join(" | ").slice(0, 1000);

  const { error: updateError } = await supabaseAdmin
    .from("match_introductions")
    .update({
      person_a_message_id: personAMessageId,
      person_b_message_id: personBMessageId,
      status: bothDelivered ? "pending" : "send_failed",
      sent_at: bothDelivered
        ? introduction.sent_at ?? retryAt
        : null,
      send_error: bothDelivered
        ? null
        : combinedError ||
          "Retry did not deliver every missing consent message.",
    })
    .eq("id", introduction.id);

  if (updateError) {
    redirectWithError(
      "The retry may have sent messages, but the introduction record could not be updated. Check the log before retrying again."
    );
  }

  const { error: logError } = await supabaseAdmin
    .from("whatsapp_message_logs")
    .insert(logs);

  if (logError) {
    redirectWithError(
      `Messages were attempted, but the message log could not be written: ${logError.message}`
    );
  }

  if (!bothDelivered) {
    redirectWithError(
      `Consent retry did not complete for both recipients: ${
        combinedError || "WhatsApp did not return both message IDs."
      }`
    );
  }

  redirectWithMessage(
    "Consent messages are now delivered to both recipients. The introduction is pending."
  );
}

export async function retryContactShare(
  introductionId: string,
  formData: FormData
): Promise<void> {
  void formData;

  const { data, error } = await supabaseAdmin
    .from("match_introductions")
    .select(
      "id, person_a_id, person_b_id, match_score, status, person_a_response, person_b_response, person_a_contact_message_id, person_b_contact_message_id, contacts_shared_at, contact_retry_count"
    )
    .eq("id", introductionId)
    .maybeSingle();

  if (error) {
    redirectWithError(error.message);
  }

  if (!data) {
    redirectWithError("Introduction not found.");
  }

  const introduction = data as IntroductionRecord;

  if (
    introduction.status !== "mutual_yes" ||
    introduction.person_a_response !== "yes" ||
    introduction.person_b_response !== "yes"
  ) {
    redirectWithError(
      "Contact sharing can only be retried after both people have said Yes."
    );
  }

  if (introduction.contacts_shared_at) {
    redirectWithError(
      "Contacts have already been shared for this introduction."
    );
  }

  if (introduction.contact_retry_count >= MAX_RETRIES) {
    redirectWithError(
      `Contact share retry limit reached (${MAX_RETRIES} attempts).`
    );
  }

  const { data: peopleData, error: peopleError } =
    await supabaseAdmin
      .from("persons")
      .select("id, full_name, whatsapp_number")
      .in("id", [
        introduction.person_a_id,
        introduction.person_b_id,
      ]);

  if (peopleError) {
    redirectWithError(peopleError.message);
  }

  const people = (peopleData ?? []) as RetryPerson[];
  const personA = people.find(
    (person) => person.id === introduction.person_a_id
  );
  const personB = people.find(
    (person) => person.id === introduction.person_b_id
  );

  if (!personA || !personB) {
    redirectWithError(
      "One of the introduction profiles no longer exists."
    );
  }

  const needsPersonA =
    !introduction.person_a_contact_message_id;
  const needsPersonB =
    !introduction.person_b_contact_message_id;
  const retryAt = new Date().toISOString();

  if (!needsPersonA && !needsPersonB) {
    const { error: completeError } = await supabaseAdmin
      .from("match_introductions")
      .update({
        contacts_shared_at: retryAt,
        contact_share_error: null,
      })
      .eq("id", introduction.id)
      .eq("status", "mutual_yes")
      .is("contacts_shared_at", null);

    if (completeError) {
      redirectWithError(completeError.message);
    }

    redirectWithMessage(
      "Both contact messages already have message IDs. Contacts are marked as shared."
    );
  }

  const { data: claimed, error: claimError } =
    await supabaseAdmin
      .from("match_introductions")
      .update({
        contact_retry_count:
          introduction.contact_retry_count + 1,
        last_retry_at: retryAt,
      })
      .eq("id", introduction.id)
      .eq("status", "mutual_yes")
      .eq("person_a_response", "yes")
      .eq("person_b_response", "yes")
      .eq(
        "contact_retry_count",
        introduction.contact_retry_count
      )
      .is("contacts_shared_at", null)
      .select("id")
      .maybeSingle();

  if (claimError) {
    redirectWithError(claimError.message);
  }

  if (!claimed) {
    redirectWithError(
      "This retry is already in progress or contacts were already shared. Refresh and check the record."
    );
  }

  const tasks: Array<{
    side: "a" | "b";
    recipient: RetryPerson;
    matchPerson: RetryPerson;
  }> = [];

  if (needsPersonA) {
    tasks.push({
      side: "a",
      recipient: personA,
      matchPerson: personB,
    });
  }

  if (needsPersonB) {
    tasks.push({
      side: "b",
      recipient: personB,
      matchPerson: personA,
    });
  }

  const results = await Promise.allSettled(
    tasks.map((task) =>
      sendContactShare({
        recipientPhone: task.recipient.whatsapp_number,
        recipientName: task.recipient.full_name,
        matchName: task.matchPerson.full_name,
        contactPhone: task.matchPerson.whatsapp_number,
      })
    )
  );

  let personAContactMessageId =
    introduction.person_a_contact_message_id;
  let personBContactMessageId =
    introduction.person_b_contact_message_id;
  const errors: string[] = [];
  const logs: Array<Record<string, unknown>> = [];
  const templateName = contactTemplateName();

  results.forEach((result, index) => {
    const task = tasks[index];
    const resultError =
      result.status === "rejected"
        ? errorText(result.reason)
        : null;

    if (result.status === "fulfilled") {
      if (task.side === "a") {
        personAContactMessageId =
          result.value.messageId;
      } else {
        personBContactMessageId =
          result.value.messageId;
      }
    } else if (resultError) {
      errors.push(
        `${task.recipient.full_name}: ${resultError}`
      );
    }

    logs.push({
      introduction_id: introduction.id,
      recipient_person_id: task.recipient.id,
      candidate_person_id: task.matchPerson.id,
      match_score: introduction.match_score,
      status:
        result.status === "fulfilled" ? "sent" : "failed",
      template_name: templateName,
      recipient_phone_last4: last4(
        task.recipient.whatsapp_number
      ),
      meta_message_id:
        result.status === "fulfilled"
          ? result.value.messageId
          : null,
      error_message: resultError?.slice(0, 1000) ?? null,
      sent_at: retryAt,
    });
  });

  const bothDelivered = Boolean(
    personAContactMessageId && personBContactMessageId
  );
  const combinedError = errors.join(" | ").slice(0, 1000);

  const { error: updateError } = await supabaseAdmin
    .from("match_introductions")
    .update({
      person_a_contact_message_id:
        personAContactMessageId,
      person_b_contact_message_id:
        personBContactMessageId,
      contacts_shared_at: bothDelivered ? retryAt : null,
      contact_share_error: bothDelivered
        ? null
        : combinedError ||
          "Retry did not deliver every missing contact message.",
    })
    .eq("id", introduction.id);

  if (updateError) {
    redirectWithError(
      "The retry may have sent messages, but the introduction record could not be updated. Check the log before retrying again."
    );
  }

  const { error: logError } = await supabaseAdmin
    .from("whatsapp_message_logs")
    .insert(logs);

  if (logError) {
    redirectWithError(
      `Messages were attempted, but the message log could not be written: ${logError.message}`
    );
  }

  if (!bothDelivered) {
    redirectWithError(
      `Contact share retry did not complete for both recipients: ${
        combinedError || "WhatsApp did not return both message IDs."
      }`
    );
  }

  redirectWithMessage(
    "Contact details were shared with the remaining recipient."
  );
}
