import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { supabaseAdmin } from "@/lib/supabase-admin";

export const BIODATA_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
export const BIODATA_LINK_TTL_DAYS = 7;

const BIODATA_LINK_TTL_MS =
  BIODATA_LINK_TTL_DAYS * 24 * 60 * 60 * 1000;

function generateBiodataToken() {
  return randomBytes(32).toString("base64url");
}

export function hashBiodataToken(token: string) {
  return createHash("sha256")
    .update(token, "utf8")
    .digest("hex");
}

function appBaseUrl() {
  const configured =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();

  if (vercelUrl) {
    return `https://${vercelUrl
      .replace(/^https?:\/\//i, "")
      .replace(/\/+$/, "")}`;
  }

  return "http://localhost:3000";
}

export function biodataPagePath(token: string) {
  return `/match/${token}`;
}

export function biodataPageUrl(token: string) {
  return `${appBaseUrl()}${biodataPagePath(token)}`;
}

type CreateBiodataLinkInput = {
  introductionId: string | null;
  viewerPersonId: string;
  candidatePersonId: string;
};

export type CreatedBiodataLink = {
  id: string;
  token: string;
  path: string;
  url: string;
  expiresAt: string;
};

/**
 * Creates one secure biodata link. Only the SHA-256 hash of the token is
 * stored; the raw token is returned once so it can be placed in a
 * WhatsApp template URL parameter. Links expire after 7 days.
 */
export async function createBiodataLink({
  introductionId,
  viewerPersonId,
  candidatePersonId,
}: CreateBiodataLinkInput): Promise<CreatedBiodataLink> {
  const token = generateBiodataToken();
  const expiresAt = new Date(
    Date.now() + BIODATA_LINK_TTL_MS
  ).toISOString();

  const { data, error } = await supabaseAdmin
    .from("match_biodata_links")
    .insert({
      introduction_id: introductionId,
      viewer_person_id: viewerPersonId,
      candidate_person_id: candidatePersonId,
      token_hash: hashBiodataToken(token),
      expires_at: expiresAt,
    })
    .select("id, expires_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Could not create the biodata link.");
  }

  return {
    id: data.id,
    token,
    path: biodataPagePath(token),
    url: biodataPageUrl(token),
    expiresAt: data.expires_at,
  };
}

/**
 * Creates one link per recipient for an introduction:
 * Person A views Person B, and Person B views Person A.
 */
export async function createIntroductionBiodataLinks(
  introductionId: string,
  personAId: string,
  personBId: string
) {
  const [personA, personB] = await Promise.all([
    createBiodataLink({
      introductionId,
      viewerPersonId: personAId,
      candidatePersonId: personBId,
    }),
    createBiodataLink({
      introductionId,
      viewerPersonId: personBId,
      candidatePersonId: personAId,
    }),
  ]);

  return { personA, personB };
}
