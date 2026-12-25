import "server-only";

import {
  BIODATA_TOKEN_PATTERN,
  hashBiodataToken,
} from "@/lib/biodata-links";
import {
  PROFILE_PHOTO_BUCKET,
  type BiodataValues,
} from "@/lib/biodata";
import { supabaseAdmin } from "@/lib/supabase-admin";

const PHOTO_URL_TTL_SECONDS = 5 * 60;

export type PublicBiodataPerson = {
  id: string;
  profile_code: string;
  full_name: string;
  gender: string;
  date_of_birth: string;
  height_cm: number;
  diet: string;
  education_level: string;
  education_detail: string;
  job_title: string;
  city: string;
  state_province: string | null;
  country: string;
  willing_to_relocate: boolean;
};

export type ResolvedPublicBiodata = {
  person: PublicBiodataPerson;
  biodata: BiodataValues | null;
  photoUrl: string | null;
  expiresAt: string;
};

type BiodataLinkRecord = {
  candidate_person_id: string;
  expires_at: string;
};

/**
 * Resolves a raw token from the public URL. Returns null for malformed,
 * unknown, or expired tokens. Approved biodata fields only: contact
 * columns (WhatsApp number, email, etc.) are never selected.
 */
export async function resolvePublicBiodataByToken(
  token: string
): Promise<ResolvedPublicBiodata | null> {
  if (!BIODATA_TOKEN_PATTERN.test(token)) {
    return null;
  }

  const { data: linkData, error: linkError } =
    await supabaseAdmin
      .from("match_biodata_links")
      .select("candidate_person_id, expires_at")
      .eq("token_hash", hashBiodataToken(token))
      .maybeSingle();

  if (linkError) {
    throw new Error(linkError.message);
  }

  if (!linkData) {
    return null;
  }

  const link = linkData as BiodataLinkRecord;

  if (
    new Date(link.expires_at).getTime() <= Date.now()
  ) {
    return null;
  }

  const [personResult, biodataResult] =
    await Promise.all([
      supabaseAdmin
        .from("persons")
        .select(
          "id, profile_code, full_name, gender, date_of_birth, height_cm, diet, education_level, education_detail, job_title, city, state_province, country, willing_to_relocate"
        )
        .eq("id", link.candidate_person_id)
        .maybeSingle(),

      supabaseAdmin
        .from("person_biodata")
        .select(
          "marital_status, caste, complexion, blood_group, birth_time, birth_place, father_name, father_job, mother_name, mother_job, siblings, highest_degree, college, graduation_year, hobbies, interests, favourite_food, company, work_location, yearly_income, profile_photo_path"
        )
        .eq("person_id", link.candidate_person_id)
        .maybeSingle(),
    ]);

  if (personResult.error) {
    throw new Error(personResult.error.message);
  }

  if (biodataResult.error) {
    throw new Error(biodataResult.error.message);
  }

  if (!personResult.data) {
    return null;
  }

  const biodata =
    (biodataResult.data as BiodataValues | null) ?? null;

  let photoUrl: string | null = null;

  if (biodata?.profile_photo_path) {
    const { data: signedPhoto, error: signedPhotoError } =
      await supabaseAdmin.storage
        .from(PROFILE_PHOTO_BUCKET)
        .createSignedUrl(
          biodata.profile_photo_path,
          PHOTO_URL_TTL_SECONDS
        );

    if (signedPhotoError) {
      console.warn(
        "Could not create public biodata photo URL:",
        signedPhotoError.message
      );
    } else {
      photoUrl = signedPhoto?.signedUrl ?? null;
    }
  }

  return {
    person: personResult.data as PublicBiodataPerson,
    biodata,
    photoUrl,
    expiresAt: link.expires_at,
  };
}
