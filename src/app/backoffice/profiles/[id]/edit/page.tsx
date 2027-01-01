import Link from "next/link";
import { notFound } from "next/navigation";

import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import { Alert, secondaryButtonClass } from "@/components/backoffice/ui";
import { supabaseAdmin } from "@/lib/supabase-admin";

import { updateProfile } from "../../actions";
import {
  ProfileForm,
  type PreferenceValues,
  type ProfileValues,
} from "../../profile-form";

type PageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function EditProfilePage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { error: pageError } = await searchParams;

  const { data: profile, error: profileError } =
    await supabaseAdmin
      .from("persons")
      .select(
        "id, profile_code, full_name, gender, date_of_birth, height_cm, diet, education_level, education_detail, job_title, city, state_province, country, whatsapp_number, willing_to_relocate, active"
      )
      .eq("id", id)
      .single();

  if (profileError || !profile) {
    notFound();
  }

  const {
    data: preferences,
    error: preferenceError,
  } = await supabaseAdmin
    .from("partner_preferences")
    .select(
      "preferred_gender, min_age, max_age, min_height_cm, max_height_cm, accepted_diets, minimum_education_rank, accepted_countries, accepted_cities"
    )
    .eq("person_id", id)
    .maybeSingle();

  return (
    <BackofficeShell
      title={`Edit ${profile.full_name}`}
      description="Update this profile and its partner preferences."
      actions={
        <Link
          href={`/backoffice/profiles/${id}/biodata`}
          className={secondaryButtonClass}
        >
          Edit biodata &amp; photo
        </Link>
      }
    >
      {(pageError || preferenceError) && (
        <Alert tone="error">
          {pageError ??
            `Preference error: ${preferenceError?.message}`}
        </Alert>
      )}

      <ProfileForm
        action={updateProfile}
        submitLabel="Save changes"
        profile={profile as ProfileValues}
        preferences={preferences as PreferenceValues | null}
      />
    </BackofficeShell>
  );
}
