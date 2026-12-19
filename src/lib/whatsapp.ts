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

type Day8TemplateComponent = Record<string, unknown>;

type MetaTemplateResponse = {
  messages?: Array<{
    id?: string;
  }>;
  error?: {
    message?: string;
    code?: number;
  };
};

async function sendDay8Template(
  recipientPhone: string,
  templateName: string,
  components: Day8TemplateComponent[],
) {
  const apiVersion =
    process.env.WHATSAPP_GRAPH_API_VERSION ?? "v25.0";

  const phoneNumberId =
    process.env.WHATSAPP_PHONE_NUMBER_ID;

  const accessToken =
    process.env.WHATSAPP_ACCESS_TOKEN;

  const templateLanguage =
    process.env.WHATSAPP_TEMPLATE_LANGUAGE ?? "en_US";

  if (!phoneNumberId || !accessToken) {
    throw new Error(
      "WhatsApp phone number ID or access token is missing.",
    );
  }

  const normalizedPhone = recipientPhone.replace(/\D/g, "");

  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: normalizedPhone,
        type: "template",
        template: {
          name: templateName,
          language: {
            code: templateLanguage,
          },
          components,
        },
      }),
      cache: "no-store",
    },
  );

  const result =
    (await response.json()) as MetaTemplateResponse;

  if (!response.ok) {
    throw new Error(
      result.error?.message ??
        `WhatsApp API returned HTTP ${response.status}.`,
    );
  }

  const messageId = result.messages?.[0]?.id;

  if (!messageId) {
    throw new Error(
      "WhatsApp accepted the request but returned no message ID.",
    );
  }

  return {
    messageId,
  };
}

type SendConsentRequestInput = {
  recipientPhone: string;
  recipientName: string;
  candidateName: string;
  candidateProfileCode: string;
  candidateAge: number;
  candidateEducation: string;
  candidateJob: string;
  candidateLocation: string;
  candidateDiet: string;
  matchScore: number;
  introductionId: string;
  party: "a" | "b";
};

export async function sendConsentRequest(
  input: SendConsentRequestInput,
) {
  const templateName =
    process.env.WHATSAPP_CONSENT_TEMPLATE_NAME ??
    "jain_match_consent";

  const yesPayload =
    `JM1:${input.introductionId}:${input.party}:yes`;

  const noPayload =
    `JM1:${input.introductionId}:${input.party}:no`;

  return sendDay8Template(
    input.recipientPhone,
    templateName,
    [
      {
        type: "body",
        parameters: [
          { type: "text", text: input.recipientName },
          { type: "text", text: input.candidateName },
          {
            type: "text",
            text: input.candidateProfileCode,
          },
          {
            type: "text",
            text: String(input.candidateAge),
          },
          {
            type: "text",
            text: input.candidateEducation,
          },
          { type: "text", text: input.candidateJob },
          {
            type: "text",
            text: input.candidateLocation,
          },
          { type: "text", text: input.candidateDiet },
          {
            type: "text",
            text: String(input.matchScore),
          },
        ],
      },
      {
        type: "button",
        sub_type: "quick_reply",
        index: "0",
        parameters: [
          {
            type: "payload",
            payload: yesPayload,
          },
        ],
      },
      {
        type: "button",
        sub_type: "quick_reply",
        index: "1",
        parameters: [
          {
            type: "payload",
            payload: noPayload,
          },
        ],
      },
    ],
  );
}

type SendContactShareInput = {
  recipientPhone: string;
  recipientName: string;
  matchName: string;
  contactPhone: string;
};

export async function sendContactShare(
  input: SendContactShareInput,
) {
  const templateName =
    process.env.WHATSAPP_CONTACT_TEMPLATE_NAME ??
    "jain_match_contact_share";

  const contactDigits =
    input.contactPhone.replace(/\D/g, "");

  return sendDay8Template(
    input.recipientPhone,
    templateName,
    [
      {
        type: "body",
        parameters: [
          { type: "text", text: input.recipientName },
          { type: "text", text: input.matchName },
          { type: "text", text: input.contactPhone },
          {
            type: "text",
            text: `https://wa.me/${contactDigits}`,
          },
        ],
      },
    ],
  );
}