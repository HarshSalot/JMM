import Link from "next/link";

import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import {
  Alert,
  Card,
  EmptyState,
  StatusBadge,
  primaryButtonClass,
  selectClass,
} from "@/components/backoffice/ui";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  calculateAge,
  educationLabel,
  findRankedCandidates,
  formatValue,
  type CriterionResult,
  type MatchPerson,
  type PartnerPreference,
  type PersonWithPreference,
  type RankedCandidate,
} from "@/lib/matching";

import { SendMutualIntroductionForm } from "./send-mutual-introduction-form";
import { SendRecommendationForm } from "./send-recommendation-form";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{
    personId?: string;
    message?: string;
    error?: string;
  }>;
};

export default async function FindMatchesPage({
  searchParams,
}: PageProps) {
  const { personId, message, error } = await searchParams;

  const [profilesResult, preferencesResult] =
    await Promise.all([
      supabaseAdmin
        .from("persons")
        .select(
          "id, profile_code, full_name, gender, date_of_birth, height_cm, diet, education_level, education_rank, education_detail, job_title, city, state_province, country, willing_to_relocate, active"
        )
        .eq("active", true)
        .order("profile_code"),

      supabaseAdmin
        .from("partner_preferences")
        .select(
          "person_id, preferred_gender, min_age, max_age, min_height_cm, max_height_cm, accepted_diets, minimum_education_rank, accepted_countries, accepted_cities"
        ),
    ]);

  const databaseError =
    profilesResult.error ?? preferencesResult.error;

  const profiles = (profilesResult.data ?? []) as MatchPerson[];

  const preferences = (preferencesResult.data ??
    []) as PartnerPreference[];

  const preferencesByPerson = new Map(
    preferences.map((preference) => [
      preference.person_id,
      preference,
    ])
  );

  const peopleWithPreferences: PersonWithPreference[] =
    profiles.flatMap((profile) => {
      const preference = preferencesByPerson.get(profile.id);

      if (!preference) {
        return [];
      }

      return [
        {
          ...profile,
          preferences: preference,
        },
      ];
    });

  const selectedPerson = personId
    ? peopleWithPreferences.find(
        (person) => person.id === personId
      )
    : undefined;

  const candidates = selectedPerson
    ? findRankedCandidates(
        selectedPerson,
        peopleWithPreferences
      )
    : [];

  const mutualCount = candidates.filter(
    (candidate) => candidate.mutual
  ).length;

  return (
    <BackofficeShell
      title="Find Matches"
      description="Pick a person to see every active candidate ranked against their partner preferences."
    >
      {message && <Alert tone="success">{message}</Alert>}

      {error && <Alert tone="error">{error}</Alert>}

      {databaseError && (
        <Alert tone="error">
          Database error: {databaseError.message}
        </Alert>
      )}

      <Card>
        <form
          method="get"
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <label className="block min-w-0 flex-1">
            <span className="text-sm font-medium text-slate-700">
              Selected person
            </span>

            <select
              name="personId"
              defaultValue={personId ?? ""}
              className={`mt-1.5 ${selectClass}`}
              required
            >
              <option value="" disabled>
                Select a person
              </option>

              {peopleWithPreferences.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.profile_code} — {person.full_name}
                </option>
              ))}
            </select>
          </label>

          <button
            type="submit"
            className={`${primaryButtonClass} shrink-0 sm:min-w-32`}
          >
            Search
          </button>
        </form>
      </Card>

      {selectedPerson && (
        <>
          <SelectedProfileCard person={selectedPerson} />

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                Candidates
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                {candidates.length}{" "}
                {candidates.length === 1
                  ? "candidate"
                  : "candidates"}{" "}
                for {selectedPerson.full_name} ·{" "}
                {mutualCount} mutual{" "}
                {mutualCount === 1 ? "match" : "matches"}
              </p>
            </div>

            <Link
              href="/backoffice/profiles"
              className="text-sm font-semibold text-emerald-700 hover:underline"
            >
              Manage Profiles →
            </Link>
          </div>

          {candidates.length === 0 ? (
            <EmptyState
              title="No candidates found"
              description={`No active profiles currently match ${selectedPerson.full_name}'s preferred gender and have partner preferences saved.`}
            />
          ) : (
            <div className="grid gap-6">
              {candidates.map((candidate) => (
                <CandidateCard
                  key={candidate.candidate.id}
                  selectedPerson={selectedPerson}
                  ranked={candidate}
                />
              ))}
            </div>
          )}
        </>
      )}

      {!selectedPerson && personId && (
        <Alert tone="error">
          The selected person was not found, is inactive, or does
          not have partner preferences.
        </Alert>
      )}
    </BackofficeShell>
  );
}

function SelectedProfileCard({
  person,
}: {
  person: PersonWithPreference;
}) {
  return (
    <Card className="border border-emerald-100 bg-emerald-50/60 ring-emerald-100">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">
            Selected person
          </p>

          <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
            {person.full_name}

            <span className="ml-2 align-middle text-sm font-medium text-slate-500">
              {person.profile_code}
            </span>
          </h2>
        </div>
      </div>

      <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <SummaryItem
          label="Profile"
          value={`${calculateAge(
            person.date_of_birth
          )} years, ${person.height_cm} cm`}
        />

        <SummaryItem
          label="Diet"
          value={formatValue(person.diet)}
        />

        <SummaryItem
          label="Education"
          value={educationLabel(person.education_rank)}
        />

        <SummaryItem
          label="Location"
          value={`${person.city}, ${person.country}`}
        />

        <SummaryItem
          label="Preferred age"
          value={`${person.preferences.min_age}–${person.preferences.max_age}`}
        />

        <SummaryItem
          label="Preferred height"
          value={`${person.preferences.min_height_cm}–${person.preferences.max_height_cm} cm`}
        />

        <SummaryItem
          label="Accepted diets"
          value={displayList(
            person.preferences.accepted_diets
          )}
        />

        <SummaryItem
          label="Accepted locations"
          value={displayList(
            person.preferences.accepted_cities.length > 0
              ? person.preferences.accepted_cities
              : person.preferences.accepted_countries
          )}
        />
      </div>
    </Card>
  );
}

function CandidateCard({
  selectedPerson,
  ranked,
}: {
  selectedPerson: PersonWithPreference;
  ranked: RankedCandidate;
}) {
  const candidate = ranked.candidate;

  const candidatePassed =
    ranked.candidateAcceptsSelected.criteria.filter(
      (criterion) => criterion.passed
    ).length;

  const totalCriteria =
    ranked.candidateAcceptsSelected.criteria.length;

  const reviewHref =
    `/backoffice/matches/review/${candidate.id}` +
    `?personId=${encodeURIComponent(selectedPerson.id)}`;

  return (
    <article className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
      <header className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">
            Match candidate
          </p>

          <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
            {selectedPerson.full_name} &amp;{" "}
            {candidate.full_name}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {selectedPerson.profile_code} ·{" "}
            {candidate.profile_code}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              {ranked.score}% match
            </span>

            {ranked.mutual ? (
              <StatusBadge tone="emerald">
                Mutual match ✓
              </StatusBadge>
            ) : (
              <StatusBadge tone="amber">
                Not mutual
              </StatusBadge>
            )}

            <span className="text-xs text-slate-500">
              {candidate.full_name}&apos;s preferences:{" "}
              {candidatePassed}/{totalCriteria}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
          <a
            href={reviewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
          >
            Review profile ↗
          </a>

          <p className="text-xs text-slate-500">
            Opens {candidate.full_name}&apos;s public biodata
          </p>
        </div>
      </header>

      <section className="p-5 sm:p-6">
        <h4 className="text-sm font-semibold text-slate-900">
          {selectedPerson.full_name}&apos;s preferences for{" "}
          {candidate.full_name}
        </h4>

        <CriteriaTable
          candidateName={candidate.full_name}
          criteria={ranked.visibleCriteria}
        />
      </section>

      <footer className="border-t border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-md text-sm text-slate-600">
            <p className="font-semibold text-slate-900">
              Send through WhatsApp
            </p>

            <p className="mt-1 leading-6">
              A mutual request asks both people for consent;
              contact details are shared only after both accept.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-64">
            <SendMutualIntroductionForm
              personAId={selectedPerson.id}
              personBId={candidate.id}
              matchScore={ranked.score}
            />

            <SendRecommendationForm
              selectedPersonId={selectedPerson.id}
              candidateId={candidate.id}
              recipientRole="personA"
              recipientName={selectedPerson.full_name}
            />

            <SendRecommendationForm
              selectedPersonId={selectedPerson.id}
              candidateId={candidate.id}
              recipientRole="candidate"
              recipientName={candidate.full_name}
            />
          </div>
        </div>
      </footer>
    </article>
  );
}

function CriteriaTable({
  candidateName,
  criteria,
}: {
  candidateName: string;
  criteria: CriterionResult[];
}) {
  return (
    <div className="mt-3 overflow-x-auto rounded-xl ring-1 ring-slate-200/70">
      <table className="w-full min-w-[28rem] text-left text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              Criteria
            </th>
            <th className="px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              {candidateName}
            </th>
            <th className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
              Result
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {criteria.map((criterion) => (
            <tr
              key={criterion.label}
              className={
                criterion.passed ? "" : "bg-red-50/40"
              }
            >
              <td className="px-4 py-3 align-top">
                <p className="font-semibold text-slate-900">
                  {criterion.label}
                </p>

                <p className="mt-0.5 text-xs text-slate-500">
                  Expected {criterion.expected}
                </p>
              </td>

              <td className="px-4 py-3 align-top font-medium text-slate-700">
                {criterion.actual}
              </td>

              <td className="px-4 py-3 text-right align-top">
                <span
                  aria-label={
                    criterion.passed ? "Matches" : "Does not match"
                  }
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold ${
                    criterion.passed
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {criterion.passed ? "✓" : "✗"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
        {label}
      </p>

      <p className="mt-0.5 font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function displayList(values: string[]): string {
  if (values.length === 0) {
    return "Any";
  }

  return values.map(formatValue).join(", ");
}
