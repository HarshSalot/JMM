import "server-only";

import {
  calculateAge,
  formatValue,
  type MatchPerson,
} from "@/lib/matching";

type SendMatchRecommendationInput = {
  recipientPhone: string;
  recipientName: string;
  candidate: MatchPerson;
  score: number;
};

type MetaSendResponse = {
  messages?: Array<{
    id: string;
  }>;

  error?: {
    message: string;
    type?: string;
    code?: number;
    error_subcode?: number;
    fbtrace_id?: string;
  };
};

export type WhatsAppSendResult = {
  messageId: string;
};

export async function sendMatchRecommendation({
  recipientPhone,
  recipientName,
  candidate,
  score,
}: SendMatchRecommendationInput): Promise<WhatsAppSendResult> {
  const graphApiVersion = requiredEnvironmentVariable(
    "WHATSAPP_GRAPH_API_VERSION"
  );

  const phoneNumberId = requiredEnvironmentVariable(
    "WHATSAPP_PHONE_NUMBER_ID"
  );

  const accessToken = requiredEnvironmentVariable(
    "WHATSAPP_ACCESS_TOKEN"
  );

  const templateName = requiredEnvironmentVariable(
    "WHATSAPP_TEMPLATE_NAME"
  );

  const templateLanguage = requiredEnvironmentVariable(
    "WHATSAPP_TEMPLATE_LANGUAGE"
  );

  const normalizedRecipient = normalizePhoneNumber(
    recipientPhone
  );

  const endpoint =
    `https://graph.facebook.com/` +
    `${graphApiVersion}/${phoneNumberId}/messages`;

  const response = await fetch(endpoint, {
    method: "POST",

    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: normalizedRecipient,
      type: "template",

      template: {
        name: templateName,

        language: {
          code: templateLanguage,
        },

        components: [
          {
            type: "body",

            parameters: [
              {
                type: "text",
                text: firstName(recipientName),
              },
              {
                type: "text",
                text: candidate.full_name,
              },
              {
                type: "text",
                text: String(
                  calculateAge(candidate.date_of_birth)
                ),
              },
              {
                type: "text",
                text: `${candidate.height_cm} cm`,
              },
              {
                type: "text",
                text: candidate.education_detail,
              },
              {
                type: "text",
                text: candidate.job_title,
              },
              {
                type: "text",
                text: `${candidate.city}, ${candidate.country}`,
              },
              {
                type: "text",
                text: formatValue(candidate.diet),
              },
              {
                type: "text",
                text: String(score),
              },
            ],
          },
        ],
      },
    }),

    cache: "no-store",
  });

  const responseBody =
    (await response.json()) as MetaSendResponse;

  if (!response.ok) {
    const metaMessage =
      responseBody.error?.message ??
      `WhatsApp API returned HTTP ${response.status}.`;

    const metaCode = responseBody.error?.code
      ? ` Meta error code: ${responseBody.error.code}.`
      : "";

    throw new Error(`${metaMessage}${metaCode}`);
  }

  const messageId = responseBody.messages?.[0]?.id;

  if (!messageId) {
    throw new Error(
      "WhatsApp accepted the request but did not return a message ID."
    );
  }

  return {
    messageId,
  };
}

function requiredEnvironmentVariable(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Required environment variable ${name} is missing.`
    );
  }

  return value;
}

function normalizePhoneNumber(phoneNumber: string): string {
  const normalized = phoneNumber.replace(/\D/g, "");

  if (!/^[1-9][0-9]{7,14}$/.test(normalized)) {
    throw new Error(
      "The recipient WhatsApp number is not in valid international format."
    );
  }

  return normalized;
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}