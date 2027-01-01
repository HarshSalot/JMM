"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { supabaseAdmin } from "@/lib/supabase-admin";

type ProfilePayload = {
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
  whatsapp_number: string;
  willing_to_relocate: boolean;
  active: boolean;
};

type PreferencePayload = {
  preferred_gender: string;
  min_age: number;
  max_age: number;
  min_height_cm: number;
  max_height_cm: number;
  accepted_diets: string[];
  minimum_education_rank: number;
  accepted_countries: string[];
  accepted_cities: string[];
};

type ParsedForm = {
  profile: ProfilePayload;
  preferences: PreferencePayload;
};

export async function createProfile(
  formData: FormData
): Promise<void> {
  let parsed: ParsedForm;

  try {
    parsed = parseProfileForm(formData);
  } catch (error) {
    redirect(
      `/backoffice/profiles/new?error=${encodeURIComponent(
        getErrorMessage(error)
      )}`
    );
  }

  const { data: person, error: personError } =
    await supabaseAdmin
      .from("persons")
      .insert(parsed.profile)
      .select("id")
      .single();

  if (personError || !person) {
    redirect(
      `/backoffice/profiles/new?error=${encodeURIComponent(
        personError?.message ?? "Profile could not be created."
      )}`
    );
  }

  const { error: preferenceError } = await supabaseAdmin
    .from("partner_preferences")
    .insert({
      person_id: person.id,
      ...parsed.preferences,
    });

  if (preferenceError) {
    // Remove the incomplete profile if its preferences fail.
    await supabaseAdmin
      .from("persons")
      .delete()
      .eq("id", person.id);

    redirect(
      `/backoffice/profiles/new?error=${encodeURIComponent(
        preferenceError.message
      )}`
    );
  }

  revalidatePath("/backoffice");
  revalidatePath("/backoffice/profiles");

  redirect(
    `/backoffice/profiles?message=${encodeURIComponent(
      "Profile created successfully."
    )}`
  );
}

export async function updateProfile(
  formData: FormData
): Promise<void> {
  const id = requiredText(formData, "id");

  let parsed: ParsedForm;

  try {
    parsed = parseProfileForm(formData);
  } catch (error) {
    redirect(
      `/backoffice/profiles/${id}/edit?error=${encodeURIComponent(
        getErrorMessage(error)
      )}`
    );
  }

  const { error: profileError } = await supabaseAdmin
    .from("persons")
    .update(parsed.profile)
    .eq("id", id)
    .select("id")
    .single();

  if (profileError) {
    redirect(
      `/backoffice/profiles/${id}/edit?error=${encodeURIComponent(
        profileError.message
      )}`
    );
  }

  const { error: preferenceError } = await supabaseAdmin
    .from("partner_preferences")
    .upsert(
      {
        person_id: id,
        ...parsed.preferences,
      },
      {
        onConflict: "person_id",
      }
    );

  if (preferenceError) {
    redirect(
      `/backoffice/profiles/${id}/edit?error=${encodeURIComponent(
        preferenceError.message
      )}`
    );
  }

  revalidatePath("/backoffice");
  revalidatePath("/backoffice/profiles");
  revalidatePath(`/backoffice/profiles/${id}/edit`);

  redirect(
    `/backoffice/profiles?message=${encodeURIComponent(
      "Profile updated successfully."
    )}`
  );
}

export async function setProfileActive(
  formData: FormData
): Promise<void> {
  const id = requiredText(formData, "id");
  const active = formData.get("active") === "true";
  const returnTo = safeProfilesReturnPath(
    String(formData.get("returnTo") ?? "/backoffice/profiles")
  );

  const { error } = await supabaseAdmin
    .from("persons")
    .update({ active })
    .eq("id", id)
    .select("id")
    .single();

  if (error) {
    redirect(
      `${returnTo}${returnTo.includes("?") ? "&" : "?"}error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath("/backoffice");
  revalidatePath("/backoffice/profiles");
  revalidatePath("/backoffice/matches");

  redirect(
    `${returnTo}${returnTo.includes("?") ? "&" : "?"}message=${encodeURIComponent(
      active
        ? "Profile activated successfully."
        : "Profile deactivated successfully."
    )}`
  );
}

const PROFILE_FILTER_KEYS = [
  "q",
  "city",
  "country",
  "gender",
  "education",
  "status",
] as const;

function safeProfilesReturnPath(value: string): string {
  try {
    const url = new URL(value, "http://internal.local");

    if (url.pathname !== "/backoffice/profiles") {
      return "/backoffice/profiles";
    }

    const params = new URLSearchParams();

    for (const key of PROFILE_FILTER_KEYS) {
      const current = url.searchParams.get(key)?.trim();

      if (current) {
        params.set(key, current);
      }
    }

    const query = params.toString();

    return `/backoffice/profiles${query ? `?${query}` : ""}`;
  } catch {
    return "/backoffice/profiles";
  }
}

function parseProfileForm(
  formData: FormData
): ParsedForm {
  const minAge = requiredInteger(formData, "min_age");
  const maxAge = requiredInteger(formData, "max_age");
  const minHeight = requiredInteger(
    formData,
    "min_height_cm"
  );
  const maxHeight = requiredInteger(
    formData,
    "max_height_cm"
  );

  if (minAge > maxAge) {
    throw new Error(
      "Minimum preferred age cannot be greater than maximum age."
    );
  }

  if (minHeight > maxHeight) {
    throw new Error(
      "Minimum preferred height cannot be greater than maximum height."
    );
  }

  const acceptedDiets = formData
    .getAll("accepted_diets")
    .map((value) => String(value));

  if (acceptedDiets.length === 0) {
    throw new Error(
      "Select at least one accepted partner diet."
    );
  }

  return {
    profile: {
      profile_code: requiredText(
        formData,
        "profile_code"
      ).toUpperCase(),

      full_name: requiredText(formData, "full_name"),
      gender: requiredText(formData, "gender"),

      date_of_birth: requiredText(
        formData,
        "date_of_birth"
      ),

      height_cm: requiredInteger(formData, "height_cm"),
      diet: requiredText(formData, "diet"),

      education_level: requiredText(
        formData,
        "education_level"
      ),

      education_detail: requiredText(
        formData,
        "education_detail"
      ),

      job_title: requiredText(formData, "job_title"),
      city: requiredText(formData, "city"),

      state_province:
        optionalText(formData, "state_province") || null,

      country: requiredText(formData, "country"),

      whatsapp_number: requiredText(
        formData,
        "whatsapp_number"
      ),

      willing_to_relocate:
        formData.get("willing_to_relocate") === "on",

      active: formData.get("active") === "on",
    },

    preferences: {
      preferred_gender: requiredText(
        formData,
        "preferred_gender"
      ),

      min_age: minAge,
      max_age: maxAge,
      min_height_cm: minHeight,
      max_height_cm: maxHeight,
      accepted_diets: acceptedDiets,

      minimum_education_rank: requiredInteger(
        formData,
        "minimum_education_rank"
      ),

      accepted_countries: commaSeparatedList(
        formData,
        "accepted_countries"
      ),

      accepted_cities: commaSeparatedList(
        formData,
        "accepted_cities"
      ),
    },
  };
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

function optionalText(
  formData: FormData,
  field: string
): string {
  return String(formData.get(field) ?? "").trim();
}

function requiredInteger(
  formData: FormData,
  field: string
): number {
  const value = Number(formData.get(field));

  if (!Number.isInteger(value)) {
    throw new Error(`${field} must be a whole number.`);
  }

  return value;
}

function commaSeparatedList(
  formData: FormData,
  field: string
): string[] {
  return String(formData.get(field) ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}