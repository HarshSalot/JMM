import Link from "next/link";
import { notFound } from "next/navigation";

import {
  PROFILE_PHOTO_BUCKET,
  type BiodataValues,
} from "@/lib/biodata";
import { supabaseAdmin } from "@/lib/supabase-admin";

import {
  previewBiodataPage,
  saveBiodata,
} from "../../biodata-actions";
import { BiodataForm } from "./biodata-form";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    message?: string;
    error?: string;
  }>;
};

export default async function EditBiodataPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { message, error: pageError } = await searchParams;

  const [personResult, biodataResult] = await Promise.all([
    supabaseAdmin
      .from("persons")
      .select("id, profile_code, full_name, date_of_birth")
      .eq("id", id)
      .maybeSingle(),

    supabaseAdmin
      .from("person_biodata")
      .select(
        "marital_status, caste, complexion, blood_group, birth_time, birth_place, father_name, father_job, mother_name, mother_job, siblings, highest_degree, college, graduation_year, hobbies, interests, favourite_food, company, work_location, yearly_income, profile_photo_path"
      )
      .eq("person_id", id)
      .maybeSingle(),
  ]);

  if (personResult.error) {
    throw new Error(personResult.error.message);
  }

  if (!personResult.data) {
    notFound();
  }

  if (biodataResult.error) {
    throw new Error(biodataResult.error.message);
  }

  const person = personResult.data;
  const biodata =
    (biodataResult.data as BiodataValues | null) ?? null;

  let photoUrl: string | null = null;

  if (biodata?.profile_photo_path) {
    const { data: signedPhoto, error: signedPhotoError } =
      await supabaseAdmin.storage
        .from(PROFILE_PHOTO_BUCKET)
        .createSignedUrl(biodata.profile_photo_path, 60 * 60);

    if (signedPhotoError) {
      console.warn(
        "Could not create signed profile photo URL:",
        signedPhotoError.message
      );
    } else {
      photoUrl = signedPhoto?.signedUrl ?? null;
    }
  }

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

          <div className="flex flex-wrap items-center gap-2">
            <form
              action={previewBiodataPage.bind(null, person.id)}
            >
              <button
                type="submit"
                className="rounded-lg border border-emerald-700 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50"
              >
                Preview public biodata page ↗
              </button>
            </form>

            <Link
              href={`/backoffice/profiles/${person.id}/edit`}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Edit basic profile
            </Link>
          </div>
        </div>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Biodata for {person.full_name}
        </h1>

        <p className="mt-1 text-slate-600">
          Profile ID: {person.profile_code}. Add the detailed biodata and
          photograph used on the secure match biodata page.
        </p>

        {message && (
          <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            {message}
          </div>
        )}

        {pageError && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            {pageError}
          </div>
        )}

        <div className="mt-6">
          <BiodataForm
            action={saveBiodata}
            personId={person.id}
            birthDate={person.date_of_birth}
            biodata={biodata}
            photoUrl={photoUrl}
          />
        </div>
      </section>
    </main>
  );
}
