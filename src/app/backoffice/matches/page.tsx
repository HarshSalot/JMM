import Link from "next/link";
import { SendRecommendationForm } from "./send-recommendation-form";
import { SendMutualIntroductionForm } from "./send-mutual-introduction-form";
import { supabaseAdmin } from "@/lib/supabase-admin";
import {
  calculateAge,
  educationLabel,
  findMutualMatches,
  formatValue,
  type CriterionResult,
  type MatchPerson,
  type PartnerPreference,
  type PersonWithPreference,
} from "@/lib/matching";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{
    personId?: string;
    message?: string;
    error?: string;
  }>;
};

export default async function MatchesPage({
  searchParams,
}: PageProps) {
 const { personId, message, error } =
  await searchParams;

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

  const profiles =
    (profilesResult.data ?? []) as MatchPerson[];

  const preferences =
    (preferencesResult.data ?? []) as PartnerPreference[];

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

  const matches = selectedPerson
    ? findMutualMatches(
        selectedPerson,
        peopleWithPreferences
      )
    : [];

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">
      <section className="mx-auto max-w-7xl">
        <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <Link
            href="/backoffice/profiles"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            ← Profile management
          </Link>

          <Link
  href="/backoffice/messages"
  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
>
  Message history
</Link>

<Link
  href="/backoffice/introductions"
  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
>
  Introductions
</Link>

<Link
  href="/backoffice/weekly-runs"
  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
>
  Weekly runs
</Link>

<Link
  href="/backoffice"
  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-100"
>
  Admin dashboard
</Link>

          <h1 className="mt-3 text-3xl font-bold text-slate-900">
            Mutual matching
          </h1>

          <p className="mt-2 max-w-3xl text-slate-600">
            Select a person to find candidates where both
            profiles satisfy each other&apos;s requirements.
          </p>

          {message && (
            <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
              {message}
            </div>
          )}

          {error && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
              {error}
            </div>
          )}

          {databaseError && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
              Database error: {databaseError.message}
            </div>
          )}

          <form
            method="get"
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <select
              name="personId"
              defaultValue={personId ?? ""}
              className="min-w-72 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900"
              required
            >
              <option value="" disabled>
                Select Person A
              </option>

              {peopleWithPreferences.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.profile_code} — {person.full_name}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-5 py-2.5 font-semibold text-white hover:bg-emerald-800"
            >
              Find mutual matches
            </button>
          </form>
        </div>

        {selectedPerson && (
          <>
            <SelectedProfile person={selectedPerson} />

            <div className="mt-8 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Qualified matches
                </h2>

                <p className="mt-1 text-slate-600">
                  {matches.length} mutual{" "}
                  {matches.length === 1 ? "match" : "matches"}{" "}
                  found for {selectedPerson.full_name}.
                </p>
              </div>
            </div>

            {matches.length === 0 ? (
              <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
                No profile currently satisfies all preferences
                in both directions.
              </div>
            ) : (
              <div className="mt-5 grid gap-6">
                {matches.map((match) => (
                  <article
                    key={match.candidate.id}
                    className="overflow-hidden rounded-2xl bg-white shadow-sm"
                  >
                    <div className="flex flex-col gap-4 border-b border-slate-200 p-6 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-emerald-700">
                          {match.candidate.profile_code}
                        </p>

                        <h3 className="mt-1 text-2xl font-bold text-slate-900">
                          {match.candidate.full_name}
                        </h3>

                        <p className="mt-2 text-slate-600">
                          {calculateAge(
                            match.candidate.date_of_birth
                          )}{" "}
                          years · {match.candidate.height_cm} cm ·{" "}
                          {formatValue(match.candidate.diet)}
                        </p>

                        <p className="mt-1 text-slate-600">
                          {match.candidate.job_title} ·{" "}
                          {match.candidate.city},{" "}
                          {match.candidate.country}
                        </p>

                        <p className="mt-1 text-slate-600">
                          {match.candidate.education_detail}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-3 sm:items-end">
                        <div className="rounded-full bg-emerald-100 px-4 py-2 text-lg font-bold text-emerald-800">
                          {match.score}% match
                        </div>

                        <Link
                          href={`/backoffice/profiles/${match.candidate.id}/edit`}
                          className="text-sm font-semibold text-emerald-700 hover:underline"
                        >
                          Review profile
                        </Link>
                      </div>
                    </div>

                    <div className="grid gap-6 p-6 lg:grid-cols-2">
                      <CriteriaList
                        title={`${selectedPerson.full_name} accepts ${match.candidate.full_name}`}
                        criteria={
                          match.selectedAcceptsCandidate.criteria
                        }
                      />

                      <CriteriaList
                        title={`${match.candidate.full_name} accepts ${selectedPerson.full_name}`}
                        criteria={
                          match.candidateAcceptsSelected.criteria
                        }
                      />
                    </div>

                    <div className="border-t border-slate-200 bg-slate-50 px-6 py-4 text-sm text-slate-600">
                       <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <p className="font-semibold text-slate-900">
        Send through WhatsApp
      </p>

      <p className="mt-1 text-sm text-slate-600">
        Contact information remains hidden from the candidate
        summary.
      </p>
    </div>

    <SendRecommendationForm
      selectedPersonId={selectedPerson.id}
      selectedPersonName={selectedPerson.full_name}
      candidateId={match.candidate.id}
    />

    <SendMutualIntroductionForm
  personAId={selectedPerson.id}
  personBId={match.candidate.id}
  matchScore={match.score}
/>
  </div>
</div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {!selectedPerson && personId && (
          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
            The selected person was not found or does not have
            preferences.
          </div>
        )}
      </section>
    </main>
  );
}

function SelectedProfile({
  person,
}: {
  person: PersonWithPreference;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
        Person A
      </p>

      <h2 className="mt-1 text-2xl font-bold text-slate-900">
        {person.full_name}
      </h2>

      <div className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-2 lg:grid-cols-4">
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
    </section>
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
      <p className="font-medium text-slate-500">{label}</p>
      <p className="mt-0.5 font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

function CriteriaList({
  title,
  criteria,
}: {
  title: string;
  criteria: CriterionResult[];
}) {
  return (
    <section>
      <h4 className="font-semibold text-slate-900">
        {title}
      </h4>

      <div className="mt-3 space-y-2">
        {criteria.map((criterion) => (
          <div
            key={criterion.label}
            className="flex items-start justify-between gap-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm"
          >
            <div className="flex items-center gap-2">
              <span className="font-bold text-emerald-700">
                ✓
              </span>

              <span className="font-medium text-slate-800">
                {criterion.label}
              </span>
            </div>

            <span className="text-right text-slate-600">
              {criterion.actual}{" "}
              <span className="text-slate-400">
                / {criterion.expected}
              </span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function displayList(values: string[]): string {
  if (values.length === 0) {
    return "Any";
  }

  return values.map(formatValue).join(", ");
}