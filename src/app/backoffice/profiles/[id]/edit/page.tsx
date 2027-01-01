import Link from "next/link";
import { notFound } from "next/navigation";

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
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <section className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/backoffice/profiles"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            ← Profile management
          </Link>

          <Link
            href={`/backoffice/profiles/${id}/biodata`}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Edit biodata &amp; photo
          </Link>
        </div>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Edit {profile.full_name}
        </h1>

        <p className="mt-1 text-slate-600">
          Update this profile and its partner preferences.
        </p>

        {(pageError || preferenceError) && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            {pageError ??
              `Preference error: ${preferenceError?.message}`}
          </div>
        )}

        <div className="mt-6">
          <ProfileForm
            action={updateProfile}
            submitLabel="Save changes"
            profile={profile as ProfileValues}
            preferences={
              preferences as PreferenceValues | null
            }
          />
        </div>
      </section>
    </main>
  );
}