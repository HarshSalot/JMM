"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { calculateMatchScore } from "@/lib/matching";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendMatchRecommendation } from "@/lib/whatsapp";

type PersonWithPhone = {
  id: string;
  profile_code: string;
  full_name: string;
  gender: string;
  date_of_birth: string;
  height_cm: number;
  diet: string;
  education_level: string;
  education_rank: number;
  education_detail: string;
  job_title: string;
  city: string;
  state_province: string | null;
  country: string;
  whatsapp_number: string;
  willing_to_relocate: boolean;
  active: boolean;
};

type RecipientRole = "personA" | "candidate";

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

  const recipientRole: RecipientRole =
    formData.get("recipientRole") === "candidate"
      ? "candidate"
      : "personA";

  const matchesPage =
    `/backoffice/matches?personId=${encodeURIComponent(
      selectedPersonId
    )}`;

  const { data, error: profilesError } = await supabaseAdmin
    .from("persons")
    .select(
      "id, profile_code, full_name, gender, date_of_birth, height_cm, diet, education_level, education_rank, education_detail, job_title, city, state_province, country, whatsapp_number, willing_to_relocate, active"
    )
    .eq("active", true);

  if (profilesError) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        profilesError.message
      )}`
    );
  }

  const profiles = (data ?? []) as PersonWithPhone[];

  const selectedPerson = profiles.find(
    (person) => person.id === selectedPersonId
  );

  if (!selectedPerson) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "The selected person was not found or is inactive."
      )}`
    );
  }

  const candidate = profiles.find(
    (person) => person.id === candidateId
  );

  if (!candidate) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "The selected candidate was not found or is inactive."
      )}`
    );
  }

  if (selectedPerson.id === candidate.id) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "A person cannot be recommended to themselves."
      )}`
    );
  }

  const recipient =
    recipientRole === "candidate"
      ? candidate
      : selectedPerson;

  const recommended =
    recipientRole === "candidate"
      ? selectedPerson
      : candidate;

  if (!recipient.whatsapp_number) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        `${recipient.full_name}'s WhatsApp number is missing.`
      )}`
    );
  }

  const score = calculateMatchScore(
    selectedPerson,
    candidate
  );

  // Check whether this recommendation was already sent to this
  // recipient within the last 7 days.
  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  ).toISOString();

  const {
    data: recentSend,
    error: recentSendError,
  } = await supabaseAdmin
    .from("whatsapp_message_logs")
    .select("id, created_at")
    .eq("recipient_person_id", recipient.id)
    .eq("candidate_person_id", recommended.id)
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
        `${recommended.full_name} was already recommended to ${recipient.full_name} within the last 7 days.`
      )}`
    );
  }

  const phoneDigits =
    recipient.whatsapp_number.replace(/\D/g, "");

  const phoneLast4 = phoneDigits.slice(-4);

  if (phoneLast4.length !== 4) {
    redirect(
      `${matchesPage}&error=${encodeURIComponent(
        "The recipient WhatsApp number is invalid."
      )}`
    );
  }

  const templateName =
    process.env.WHATSAPP_TEMPLATE_NAME ??
    "jain_match_recommendation";

  const {
    data: messageLog,
    error: messageLogError,
  } = await supabaseAdmin
    .from("whatsapp_message_logs")
    .insert({
      recipient_person_id: recipient.id,
      candidate_person_id: recommended.id,
      match_score: score,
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

  let metaMessageId: string;

  try {
    const sendResult = await sendMatchRecommendation({
      recipientPhone: recipient.whatsapp_number,
      recipientName: recipient.full_name,
      candidate: recommended,
      score,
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

  revalidatePath("/backoffice/matches");
  revalidatePath("/backoffice/messages");

  const shortMessageId =
    metaMessageId.length > 12
      ? metaMessageId.slice(-12)
      : metaMessageId;

  redirect(
    `${matchesPage}&message=${encodeURIComponent(
      `${recommended.full_name} was sent to ${recipient.full_name}. Message reference: ${shortMessageId}`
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
