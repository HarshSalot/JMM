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

export const ON_DEMAND_SEARCH_PAYLOAD = "JM2:search";
export const ON_DEMAND_HELP_PAYLOAD = "JM2:help";

async function sendWhatsAppPayload(
  payload: Record<string, unknown>,
) {
  const apiVersion =
    process.env.WHATSAPP_GRAPH_API_VERSION ?? "v25.0";

  const phoneNumberId =
    process.env.WHATSAPP_PHONE_NUMBER_ID;

  const accessToken =
    process.env.WHATSAPP_ACCESS_TOKEN;

  if (!phoneNumberId || !accessToken) {
    throw new Error(
      "WhatsApp phone number ID or access token is missing.",
    );
  }

  const response = await fetch(
    `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    },
  );

  const result =
    (await response.json()) as MetaTemplateResponse;

  if (!response.ok) {
    const code = result.error?.code
      ? ` Meta error code: ${result.error.code}.`
      : "";

    throw new Error(
      `${result.error?.message ?? `WhatsApp API returned HTTP ${response.status}.`}${code}`,
    );
  }

  const messageId = result.messages?.[0]?.id;

  if (!messageId) {
    throw new Error(
      "WhatsApp accepted the message but returned no message ID.",
    );
  }

  return { messageId };
}

export async function sendServiceText({
  recipientPhone,
  body,
}: {
  recipientPhone: string;
  body: string;
}) {
  const normalizedPhone =
    normalizePhoneNumber(recipientPhone);

  return sendWhatsAppPayload({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: normalizedPhone,
    type: "text",
    text: {
      preview_url: false,
      body,
    },
  });
}

export async function sendOnDemandMenu({
  recipientPhone,
  recipientName,
}: {
  recipientPhone: string;
  recipientName: string;
}) {
  const normalizedPhone =
    normalizePhoneNumber(recipientPhone);

  return sendWhatsAppPayload({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: normalizedPhone,
    type: "interactive",
    interactive: {
      type: "button",
      body: {
        text:
          `Hi ${firstName(recipientName)}, what would you like to do?\n\n` +
          'Tap "Search match for me" to request a new mutual introduction now, or "Request help" for guidance.',
      },
      action: {
        buttons: [
          {
            type: "reply",
            reply: {
              id: ON_DEMAND_SEARCH_PAYLOAD,
              title: "Search match for me",
            },
          },
          {
            type: "reply",
            reply: {
              id: ON_DEMAND_HELP_PAYLOAD,
              title: "Request help",
            },
          },
        ],
      },
    },
  });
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
  /**
   * Raw one-time token for the recipient's private candidate biodata
   * page. Passed only to the URL button; only its SHA-256 hash is stored.
   */
  biodataToken?: string | null;
};

function buttonIndexFromEnv(
  name: string,
  fallback?: string
): string {
  const raw = process.env[name]?.trim() || fallback || "";

  if (!/^\d+$/.test(raw)) {
    throw new Error(
      `${name} must be a zero-based WhatsApp template button index.`
    );
  }

  return raw;
}

export function consentYesButtonIndex(): string {
  return buttonIndexFromEnv(
    "WHATSAPP_CONSENT_YES_BUTTON_INDEX",
    "0"
  );
}

export function consentNoButtonIndex(): string {
  return buttonIndexFromEnv(
    "WHATSAPP_CONSENT_NO_BUTTON_INDEX",
    "1"
  );
}

/**
 * Returns the URL-button index when the biodata link button is enabled.
 * Unset disables the URL button and sends only the two quick replies.
 * Set it to the approved template's URL button index (2 for
 * jain_match_intro_consent) to attach per-recipient biodata links.
 */
export function consentBiodataButtonIndex(): string | null {
  const raw =
    process.env.WHATSAPP_CONSENT_BIODATA_BUTTON_INDEX?.trim();

  if (!raw) {
    return null;
  }

  return buttonIndexFromEnv(
    "WHATSAPP_CONSENT_BIODATA_BUTTON_INDEX",
    raw
  );
}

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

  const yesButtonIndex = consentYesButtonIndex();
  const noButtonIndex = consentNoButtonIndex();
  const biodataButtonIndex = consentBiodataButtonIndex();
  const biodataToken = input.biodataToken?.trim() || null;

  if (biodataButtonIndex && !biodataToken) {
    throw new Error(
      "The WhatsApp biodata URL button is enabled, but no biodata token was provided."
    );
  }

  if (!biodataButtonIndex && biodataToken) {
    throw new Error(
      "A biodata token was provided, but WHATSAPP_CONSENT_BIODATA_BUTTON_INDEX is not configured."
    );
  }

  const components: Day8TemplateComponent[] = [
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
      index: yesButtonIndex,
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
      index: noButtonIndex,
      parameters: [
        {
          type: "payload",
          payload: noPayload,
        },
      ],
    },
  ];

  if (biodataButtonIndex && biodataToken) {
    components.push({
      type: "button",
      sub_type: "url",
      index: biodataButtonIndex,
      parameters: [
        {
          type: "text",
          text: biodataToken,
        },
      ],
    });
  }

  return sendDay8Template(
    input.recipientPhone,
    templateName,
    components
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