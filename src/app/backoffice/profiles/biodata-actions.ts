"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  BLOOD_GROUP_OPTIONS,
  HIGHEST_DEGREE_OPTIONS,
  JAIN_CASTE_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  MAX_PROFILE_PHOTO_BYTES,
  PROFILE_PHOTO_BUCKET,
  type BiodataEditableValues,
} from "@/lib/biodata";
import { createBiodataLink } from "@/lib/biodata-links";
import { supabaseAdmin } from "@/lib/supabase-admin";

const FIELD_LABELS: Record<string, string> = {
  date_of_birth: "Birth date",
  birth_time: "Birth time",
  birth_place: "Birth place",
  marital_status: "Marital status",
  caste: "Caste",
  complexion: "Complexion",
  blood_group: "Blood group",
  father_name: "Father's name",
  father_job: "Father's occupation",
  mother_name: "Mother's name",
  mother_job: "Mother's occupation",
  siblings: "Siblings",
  highest_degree: "Highest degree",
  college: "College or university",
  graduation_year: "Graduation year",
  hobbies: "Hobbies",
  interests: "Interests",
  favourite_food: "Favourite food",
  company: "Company or institution",
  work_location: "Work location",
  yearly_income: "Yearly income",
};

function redirectWithError(page: string, message: string): never {
  redirect(`${page}?error=${encodeURIComponent(message)}`);
}

function optionalText(
  formData: FormData,
  field: string,
  maxLength = 300
): string | null {
  const value = String(formData.get(field) ?? "").trim();

  if (!value) {
    return null;
  }

  if (value.length > maxLength) {
    throw new Error(
      `${FIELD_LABELS[field] ?? field} must be ${maxLength} characters or fewer.`
    );
  }

  return value;
}

function requiredText(
  formData: FormData,
  field: string,
  maxLength = 300
): string {
  const value = optionalText(formData, field, maxLength);

  if (!value) {
    throw new Error(
      `${FIELD_LABELS[field] ?? field} is required.`
    );
  }

  return value;
}

function requiredOption(
  formData: FormData,
  field: string,
  options: readonly string[],
  maxLength = 100
): string {
  const value = requiredText(formData, field, maxLength);

  if (!options.includes(value)) {
    throw new Error(
      `Select a valid option for ${FIELD_LABELS[field] ?? field}.`
    );
  }

  return value;
}

function requiredGraduationYear(
  formData: FormData
): number {
  const raw = String(
    formData.get("graduation_year") ?? ""
  ).trim();

  if (!raw) {
    throw new Error("Graduation year is required.");
  }

  const value = Number(raw);

  if (!Number.isInteger(value) || value < 1900 || value > 2100) {
    throw new Error(
      "Graduation year must be a whole number between 1900 and 2100."
    );
  }

  return value;
}

function requiredBirthDate(formData: FormData): string {
  const raw = String(
    formData.get("date_of_birth") ?? ""
  ).trim();

  if (!raw) {
    throw new Error("Birth date is required.");
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);

  if (!match) {
    throw new Error(
      "Birth date must use the date picker (YYYY-MM-DD)."
    );
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new Error("Birth date is not a valid date.");
  }

  if (year < 1900) {
    throw new Error("Birth date must be from 1900 or later.");
  }

  const today = new Date();
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  if (parsed.getTime() > todayUtc) {
    throw new Error("Birth date cannot be in the future.");
  }

  return raw;
}

function requiredBirthTime(formData: FormData): string {
  const raw = String(formData.get("birth_time") ?? "").trim();

  if (!raw) {
    throw new Error("Birth time is required.");
  }

  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(
    raw
  );

  if (!match) {
    throw new Error(
      "Birth time must use the time picker (HH:MM)."
    );
  }

  return `${match[1]}:${match[2]}:00`;
}

function parseBiodata(formData: FormData): BiodataEditableValues {
  return {
    marital_status: requiredOption(
      formData,
      "marital_status",
      MARITAL_STATUS_OPTIONS,
      100
    ),
    caste: requiredOption(
      formData,
      "caste",
      JAIN_CASTE_OPTIONS,
      100
    ),
    complexion: optionalText(formData, "complexion", 100),
    blood_group: requiredOption(
      formData,
      "blood_group",
      BLOOD_GROUP_OPTIONS,
      20
    ),

    birth_time: requiredBirthTime(formData),
    birth_place: requiredText(formData, "birth_place", 200),

    father_name: requiredText(formData, "father_name", 200),
    father_job: requiredText(formData, "father_job", 200),
    mother_name: requiredText(formData, "mother_name", 200),
    mother_job: requiredText(formData, "mother_job", 200),
    siblings: requiredText(formData, "siblings", 2000),

    highest_degree: requiredOption(
      formData,
      "highest_degree",
      HIGHEST_DEGREE_OPTIONS,
      200
    ),
    college: requiredText(formData, "college", 300),
    graduation_year: requiredGraduationYear(formData),

    hobbies: requiredText(formData, "hobbies", 2000),
    interests: requiredText(formData, "interests", 2000),
    favourite_food: optionalText(
      formData,
      "favourite_food",
      500
    ),

    company: requiredText(formData, "company", 200),
    work_location: requiredText(
      formData,
      "work_location",
      200
    ),
    yearly_income: optionalText(
      formData,
      "yearly_income",
      100
    ),
  };
}

function detectImageType(bytes: Uint8Array) {
  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;

  if (isJpeg) {
    return { mime: "image/jpeg", extension: "jpg" };
  }

  const pngSignature = [
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ];

  const isPng =
    bytes.length >= pngSignature.length &&
    pngSignature.every(
      (value, index) => bytes[index] === value
    );

  if (isPng) {
    return { mime: "image/png", extension: "png" };
  }

  const isWebp =
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (isWebp) {
    return { mime: "image/webp", extension: "webp" };
  }

  return null;
}

export async function saveBiodata(
  formData: FormData
): Promise<void> {
  const personId = String(formData.get("person_id") ?? "").trim();

  if (!personId) {
    redirect(
      `/backoffice/profiles?error=${encodeURIComponent(
        "A profile must be selected before saving biodata."
      )}`
    );
  }

  const page = `/backoffice/profiles/${personId}/biodata`;

  const { data: person, error: personError } =
    await supabaseAdmin
      .from("persons")
      .select("id")
      .eq("id", personId)
      .maybeSingle();

  if (personError) {
    redirectWithError(page, personError.message);
  }

  if (!person) {
    redirectWithError(page, "Profile not found.");
  }

  let fields: BiodataEditableValues;
  let birthDate: string;

  try {
    fields = parseBiodata(formData);
    birthDate = requiredBirthDate(formData);
  } catch (error) {
    redirectWithError(
      page,
      error instanceof Error
        ? error.message
        : "Biodata could not be validated."
    );
  }

  const { data: existingBiodata, error: existingError } =
    await supabaseAdmin
      .from("person_biodata")
      .select("profile_photo_path")
      .eq("person_id", personId)
      .maybeSingle();

  if (existingError) {
    redirectWithError(page, existingError.message);
  }

  const oldPhotoPath: string | null =
    existingBiodata?.profile_photo_path ?? null;

  let newPhotoPath: string | null = oldPhotoPath;
  let uploadedPhotoPath: string | null = null;

  const photo = formData.get("profile_photo");

  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_PROFILE_PHOTO_BYTES) {
      redirectWithError(
        page,
        "Photo must be 5 MB or smaller."
      );
    }

    const bytes = new Uint8Array(await photo.arrayBuffer());
    const detectedType = detectImageType(bytes);

    if (!detectedType) {
      redirectWithError(
        page,
        "Photo must be a JPEG, PNG, or WebP image."
      );
    }

    const path = `${personId}/${randomUUID()}.${detectedType.extension}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from(PROFILE_PHOTO_BUCKET)
      .upload(path, bytes, {
        contentType: detectedType.mime,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      redirectWithError(
        page,
        `Photo upload failed: ${uploadError.message}`
      );
    }

    uploadedPhotoPath = path;
    newPhotoPath = path;
  } else if (formData.get("remove_photo") === "on") {
    newPhotoPath = null;
  }

  if (!newPhotoPath) {
    redirectWithError(page, "Profile photograph is required.");
  }

  const { error: upsertError } = await supabaseAdmin
    .from("person_biodata")
    .upsert(
      {
        person_id: personId,
        ...fields,
        profile_photo_path: newPhotoPath,
      },
      {
        onConflict: "person_id",
      }
    );

  if (upsertError) {
    if (uploadedPhotoPath) {
      await supabaseAdmin.storage
        .from(PROFILE_PHOTO_BUCKET)
        .remove([uploadedPhotoPath]);
    }

    redirectWithError(page, upsertError.message);
  }

  const { error: birthDateError } = await supabaseAdmin
    .from("persons")
    .update({ date_of_birth: birthDate })
    .eq("id", personId);

  if (birthDateError) {
    redirectWithError(
      page,
      `Birth date could not be saved: ${birthDateError.message}`
    );
  }

  if (oldPhotoPath && oldPhotoPath !== newPhotoPath) {
    const { error: removeError } = await supabaseAdmin.storage
      .from(PROFILE_PHOTO_BUCKET)
      .remove([oldPhotoPath]);

    if (removeError) {
      console.warn(
        "Could not remove replaced profile photo:",
        removeError.message
      );
    }
  }

  revalidatePath("/backoffice/profiles");
  revalidatePath("/backoffice/matches");
  revalidatePath(page);

  redirect(
    `${page}?message=${encodeURIComponent(
      "Biodata saved successfully."
    )}`
  );
}

/**
 * Administrator-only preview: creates a 7-day public biodata link for
 * the profile so the secure /match/[token] page can be checked before
 * WhatsApp template integration. Preview rows have no introduction and
 * use the profile as the viewer.
 */
export async function previewBiodataPage(
  personId: string
): Promise<void> {
  const page = `/backoffice/profiles/${personId}/biodata`;

  const { data: person, error: personError } =
    await supabaseAdmin
      .from("persons")
      .select("id")
      .eq("id", personId)
      .maybeSingle();

  if (personError) {
    redirectWithError(page, personError.message);
  }

  if (!person) {
    redirectWithError(page, "Profile not found.");
  }

  let token: string;

  try {
    const link = await createBiodataLink({
      introductionId: null,
      viewerPersonId: personId,
      candidatePersonId: personId,
    });

    token = link.token;
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message
        : "Unknown error";

    redirectWithError(
      page,
      `Preview link could not be created (${detail}). Make sure docs/sql/biodata-links.sql has been run in Supabase.`
    );
  }

  redirect(`/match/${token}`);
}
