import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import {
  Alert,
  Card,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/components/backoffice/ui";
import { createBiodataLink } from "@/lib/biodata-links";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ personId?: string }>;
};

export default async function ReviewCandidateProfilePage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const { personId } = await searchParams;

  const [personResult, biodataResult] = await Promise.all([
    supabaseAdmin
      .from("persons")
      .select("id, profile_code, full_name")
      .eq("id", id)
      .maybeSingle(),

    supabaseAdmin
      .from("person_biodata")
      .select("person_id")
      .eq("person_id", id)
      .maybeSingle(),
  ]);

  if (personResult.error) {
    throw new Error(personResult.error.message);
  }

  if (!personResult.data) {
    notFound();
  }

  const person = personResult.data;

  if (biodataResult.error) {
    return (
      <BackofficeShell
        title="Review profile"
        description={`Public biodata for ${person.full_name}.`}
      >
        <Alert tone="error">
          Database error: {biodataResult.error.message}
        </Alert>
      </BackofficeShell>
    );
  }

  const findMatchesHref = personId
    ? `/backoffice/matches?personId=${encodeURIComponent(
        personId
      )}`
    : "/backoffice/matches";

  if (!biodataResult.data) {
    return (
      <BackofficeShell
        title="No public biodata yet"
        description={`${person.full_name} does not have a biodata and photograph saved yet, so the public profile cannot be opened.`}
      >
        <Card>
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-emerald-700">
            Review profile
          </p>

          <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
            {person.full_name}

            <span className="ml-2 text-sm font-medium text-slate-500">
              {person.profile_code}
            </span>
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Add the detailed biodata and profile photograph first.
            Once saved, the public biodata page opens here in the
            same style recipients see on WhatsApp.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/backoffice/profiles/${person.id}/biodata`}
              className={primaryButtonClass}
            >
              Add biodata &amp; photo
            </Link>

            <Link
              href={findMatchesHref}
              className={secondaryButtonClass}
            >
              Open Find Matches
            </Link>
          </div>
        </Card>
      </BackofficeShell>
    );
  }

  let token: string;

  try {
    const link = await createBiodataLink({
      introductionId: null,
      viewerPersonId: person.id,
      candidatePersonId: person.id,
    });

    token = link.token;
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : "Unknown error";

    return (
      <BackofficeShell
        title="Review profile"
        description={`Public biodata for ${person.full_name}.`}
      >
        <Alert tone="error">
          The preview link could not be created ({detail}).
        </Alert>
      </BackofficeShell>
    );
  }

  redirect(`/match/${token}`);
}
