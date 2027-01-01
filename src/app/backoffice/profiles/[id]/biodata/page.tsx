import Link from "next/link";
import { notFound } from "next/navigation";

import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import {
  Alert,
  secondaryButtonClass,
} from "@/components/backoffice/ui";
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
    <BackofficeShell
      title={`Biodata for ${person.full_name}`}
      description={`Profile ID: ${person.profile_code}. Add the detailed biodata and photograph used on the secure match biodata page.`}
      actions={
        <>
          <form
            action={previewBiodataPage.bind(null, person.id)}
          >
            <button
              type="submit"
              className={secondaryButtonClass}
            >
              Preview public biodata page ↗
            </button>
          </form>

          <Link
            href={`/backoffice/profiles/${person.id}/edit`}
            className={secondaryButtonClass}
          >
            Edit basic profile
          </Link>
        </>
      }
    >
      {message && <Alert tone="success">{message}</Alert>}

      {pageError && <Alert tone="error">{pageError}</Alert>}

      <BiodataForm
        action={saveBiodata}
        personId={person.id}
        birthDate={person.date_of_birth}
        biodata={biodata}
        photoUrl={photoUrl}
      />
    </BackofficeShell>
  );
}
