import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  handleIncomingMemberMessage,
  handleOnDemandMenuReply,
  parseOnDemandAction,
} from "@/lib/on-demand";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendContactShare } from "@/lib/whatsapp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ButtonResponse = "yes" | "no";
type Party = "a" | "b";

type WebhookMessage = {
  id?: string;
  from?: string;
  type?: string;
  button?: {
    payload?: string;
    text?: string;
  };
  interactive?: {
    type?: string;
    button_reply?: {
      id?: string;
      title?: string;
    };
  };
};

type MetaWebhookPayload = {
  entry?: Array<{
    changes?: Array<{
      field?: string;
      value?: {
        messages?: WebhookMessage[];
      };
    }>;
  }>;
};

type Introduction = {
  id: string;
  person_a_id: string;
  person_b_id: string;
  match_score: number;
  status: string;
  person_a_response: string;
  person_b_response: string;
  expires_at: string;
};

type Person = {
  id: string;
  full_name: string;
  whatsapp_number: string;
};

function normalizePhone(phone: string) {
  return phone.replace(/\D/g, "");
}

function logIgnoredReply(
  reason: string,
  metaMessageId?: string,
  introductionId?: string,
) {
  console.warn("WhatsApp consent reply ignored:", {
    reason,
    metaMessageId,
    introductionId,
  });
}

function parseConsentPayload(payload: string) {
  const match =
    /^JM1:([0-9a-f-]{36}):(a|b):(yes|no)$/i.exec(
      payload,
    );

  if (!match) {
    return null;
  }

  return {
    introductionId: match[1],
    party: match[2].toLowerCase() as Party,
    response: match[3].toLowerCase() as ButtonResponse,
  };
}

function verifySignature(
  rawBody: string,
  receivedSignature: string,
  appSecret: string,
) {
  const expectedSignature =
    `sha256=${createHmac("sha256", appSecret)
      .update(rawBody)
      .digest("hex")}`;

  const expectedBuffer = Buffer.from(expectedSignature);
  const receivedBuffer = Buffer.from(receivedSignature);

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return timingSafeEqual(
    expectedBuffer,
    receivedBuffer,
  );
}

function resultMessageId(
  result: PromiseSettledResult<{ messageId: string }>,
) {
  return result.status === "fulfilled"
    ? result.value.messageId
    : null;
}

function resultError(
  result: PromiseSettledResult<{ messageId: string }>,
) {
  if (result.status === "fulfilled") {
    return null;
  }

  return result.reason instanceof Error
    ? result.reason.message
    : "Unknown WhatsApp API error";
}

async function processConsentReply(
  message: WebhookMessage,
) {
  const metaMessageId = message.id;
  const senderPhone = message.from;

  const buttonPayload =
    message.button?.payload ??
    message.interactive?.button_reply?.id;

  if (!metaMessageId || !senderPhone || !buttonPayload) {
    logIgnoredReply(
      "Missing message ID, sender, or button payload",
      metaMessageId,
    );
    return;
  }

  const parsed = parseConsentPayload(buttonPayload);

  if (!parsed) {
    logIgnoredReply("Unrecognized consent button payload", metaMessageId);
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("match_introductions")
    .select(
      `
        id,
        person_a_id,
        person_b_id,
        match_score,
        status,
        person_a_response,
        person_b_response,
        expires_at
      `,
    )
    .eq("id", parsed.introductionId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    logIgnoredReply(
      "Introduction not found",
      metaMessageId,
      parsed.introductionId,
    );
    return;
  }

  const introduction = data as Introduction;

  if (introduction.status !== "pending") {
    logIgnoredReply(
      `Introduction status is ${introduction.status}`,
      metaMessageId,
      introduction.id,
    );
    return;
  }

  if (
    new Date(introduction.expires_at).getTime() <
    Date.now()
  ) {
    await supabaseAdmin
      .from("match_introductions")
      .update({
        status: "expired",
      })
      .eq("id", introduction.id)
      .eq("status", "pending");

    logIgnoredReply(
      "Introduction has expired",
      metaMessageId,
      introduction.id,
    );
    return;
  }

  const expectedPersonId =
    parsed.party === "a"
      ? introduction.person_a_id
      : introduction.person_b_id;

  const { data: senderPerson, error: senderPersonError } =
    await supabaseAdmin
      .from("persons")
      .select("id, full_name, whatsapp_number")
      .eq("id", expectedPersonId)
      .maybeSingle();

  if (senderPersonError) {
    throw new Error(senderPersonError.message);
  }

  if (!senderPerson) {
    logIgnoredReply(
      "Expected person not found",
      metaMessageId,
      introduction.id,
    );
    return;
  }

  if (
    normalizePhone(senderPerson.whatsapp_number) !==
    normalizePhone(senderPhone)
  ) {
    logIgnoredReply(
      `Sender phone does not match party ${parsed.party}`,
      metaMessageId,
      introduction.id,
    );
    return;
  }

  const { error: eventError } = await supabaseAdmin
    .from("match_response_events")
    .insert({
      introduction_id: introduction.id,
      person_id: expectedPersonId,
      meta_message_id: metaMessageId,
      response: parsed.response,
      sender_phone_last4:
        normalizePhone(senderPhone).slice(-4),
    });

  if (eventError?.code === "23505") {
      console.warn("Duplicate WhatsApp consent event:", {
        metaMessageId,
        introductionId: introduction.id,
      });
  }

    if (eventError && eventError.code !== "23505") {
    throw new Error(eventError.message);
  }

  const respondedAt = new Date().toISOString();

  const responseUpdate =
    parsed.party === "a"
      ? {
          person_a_response: parsed.response,
          person_a_responded_at: respondedAt,
          ...(parsed.response === "no"
            ? { status: "declined" }
            : {}),
        }
      : {
          person_b_response: parsed.response,
          person_b_responded_at: respondedAt,
          ...(parsed.response === "no"
            ? { status: "declined" }
            : {}),
        };

  const {
    data: updatedResponse,
    error: responseUpdateError,
  } =
    await supabaseAdmin
      .from("match_introductions")
      .update(responseUpdate)
      .eq("id", introduction.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

  if (responseUpdateError) {
    throw new Error(responseUpdateError.message);
  }

  if (!updatedResponse) {
    logIgnoredReply(
      "Introduction stopped being pending before response update",
      metaMessageId,
      introduction.id,
    );
    return;
  }

  if (parsed.response === "no") {
    return;
  }

  const { data: refreshed, error: refreshedError } =
    await supabaseAdmin
      .from("match_introductions")
      .select(
        `
          id,
          person_a_id,
          person_b_id,
          match_score,
          status,
          person_a_response,
          person_b_response,
          expires_at
        `,
      )
      .eq("id", introduction.id)
      .maybeSingle();

  if (refreshedError) {
    throw new Error(refreshedError.message);
  }

  if (
    !refreshed ||
    refreshed.status !== "pending" ||
    refreshed.person_a_response !== "yes" ||
    refreshed.person_b_response !== "yes"
  ) {
    return;
  }

  const { data: claimed, error: claimError } =
    await supabaseAdmin
      .from("match_introductions")
      .update({
        status: "mutual_yes",
      })
      .eq("id", introduction.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();

  if (claimError) {
    throw new Error(claimError.message);
  }

  if (!claimed) {
    return;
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
    throw new Error(peopleError.message);
  }

  const people = (peopleData ?? []) as Person[];

  const personA = people.find(
    (person) => person.id === introduction.person_a_id,
  );

  const personB = people.find(
    (person) => person.id === introduction.person_b_id,
  );

  if (!personA || !personB) {
    throw new Error(
      "One of the introduction profiles no longer exists.",
    );
  }

  const shareResults = await Promise.allSettled([
    sendContactShare({
      recipientPhone: personA.whatsapp_number,
      recipientName: personA.full_name,
      matchName: personB.full_name,
      contactPhone: personB.whatsapp_number,
    }),

    sendContactShare({
      recipientPhone: personB.whatsapp_number,
      recipientName: personB.full_name,
      matchName: personA.full_name,
      contactPhone: personA.whatsapp_number,
    }),
  ]);

  const personAResult = shareResults[0];
  const personBResult = shareResults[1];

  const personAMessageId =
    resultMessageId(personAResult);

  const personBMessageId =
    resultMessageId(personBResult);

  const errors = [
    resultError(personAResult),
    resultError(personBResult),
  ]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 1000);

  const bothShared =
    personAResult.status === "fulfilled" &&
    personBResult.status === "fulfilled";

  const sharedAt = new Date().toISOString();

  await supabaseAdmin
    .from("match_introductions")
    .update({
      person_a_contact_message_id: personAMessageId,
      person_b_contact_message_id: personBMessageId,
      contacts_shared_at: bothShared ? sharedAt : null,
      contact_share_error: errors || null,
    })
    .eq("id", introduction.id);

  const templateName =
    process.env.WHATSAPP_CONTACT_TEMPLATE_NAME ??
    "jain_match_contact_share";

  await supabaseAdmin.from("whatsapp_message_logs").insert([
    {
      introduction_id: introduction.id,
      recipient_person_id: personA.id,
      candidate_person_id: personB.id,
      match_score: introduction.match_score,
      status:
        personAResult.status === "fulfilled"
          ? "sent"
          : "failed",
      template_name: templateName,
      recipient_phone_last4:
        normalizePhone(personA.whatsapp_number).slice(-4),
      meta_message_id: personAMessageId,
      error_message:
        resultError(personAResult)?.slice(0, 1000) ?? null,
      sent_at:
        personAResult.status === "fulfilled"
          ? sharedAt
          : null,
    },
    {
      introduction_id: introduction.id,
      recipient_person_id: personB.id,
      candidate_person_id: personA.id,
      match_score: introduction.match_score,
      status:
        personBResult.status === "fulfilled"
          ? "sent"
          : "failed",
      template_name: templateName,
      recipient_phone_last4:
        normalizePhone(personB.whatsapp_number).slice(-4),
      meta_message_id: personBMessageId,
      error_message:
        resultError(personBResult)?.slice(0, 1000) ?? null,
      sent_at:
        personBResult.status === "fulfilled"
          ? sharedAt
          : null,
    },
  ]);
}

export async function GET(request: NextRequest) {
  const verifyToken =
    process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

  const searchParams = request.nextUrl.searchParams;

  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (
    mode === "subscribe" &&
    verifyToken &&
    token === verifyToken &&
    challenge
  ) {
    return new NextResponse(challenge, {
      status: 200,
    });
  }

  return new NextResponse("Forbidden", {
    status: 403,
  });
}

export async function POST(request: NextRequest) {
  const appSecret = process.env.META_APP_SECRET;

  if (!appSecret) {
    return NextResponse.json(
      {
        error: "Meta App Secret is not configured.",
      },
      {
        status: 503,
      },
    );
  }

  const rawBody = await request.text();

  const receivedSignature =
    request.headers.get("x-hub-signature-256") ?? "";

  if (
    !verifySignature(
      rawBody,
      receivedSignature,
      appSecret,
    )
  ) {
    return NextResponse.json(
      {
        error: "Invalid webhook signature.",
      },
      {
        status: 401,
      },
    );
  }

  try {
    const payload =
      JSON.parse(rawBody) as MetaWebhookPayload;

    const messages =
      payload.entry?.flatMap((entry) =>
        (entry.changes ?? []).flatMap(
          (change) => change.value?.messages ?? [],
        ),
      ) ?? [];

    for (const message of messages) {
      const isButtonReply =
        message.type === "button" ||
        message.interactive?.type === "button_reply";

      if (isButtonReply) {
        const payload =
          message.button?.payload ??
          message.interactive?.button_reply?.id;

        if (parseOnDemandAction(payload)) {
          await handleOnDemandMenuReply({
            metaMessageId: message.id,
            senderPhone: message.from,
            payload: payload ?? "",
          });
        } else {
          await processConsentReply(message);
        }

        continue;
      }

      // Any other member inbound message opens the 24-hour service
      // window and receives at most one interactive menu.
      await handleIncomingMemberMessage({
        metaMessageId: message.id,
        senderPhone: message.from,
      });
    }

    return NextResponse.json({
      received: true,
    });
  } catch (error) {
    console.error(
      "WhatsApp webhook processing failed:",
      error instanceof Error
        ? error.message
        : "Unknown error",
    );

    return NextResponse.json(
      {
        error: "Webhook processing failed.",
      },
      {
        status: 500,
      },
    );
  }
}