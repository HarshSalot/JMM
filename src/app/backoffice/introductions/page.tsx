import Link from "next/link";

import { BackofficeShell } from "@/components/backoffice/backoffice-shell";
import {
  Alert,
  Card,
  EmptyState,
  StatusBadge,
  formatDateTime,
  iconButtonClass,
  inputClass,
  secondaryButtonClass,
  selectClass,
} from "@/components/backoffice/ui";
import { SearchIcon } from "@/components/site/icons";
import { supabaseAdmin } from "@/lib/supabase-admin";

import { retryConsent, retryContactShare } from "./actions";

export const dynamic = "force-dynamic";

const MAX_RETRIES = 3;

const STATUS_OPTIONS = [
  "pending",
  "mutual_yes",
  "declined",
  "expired",
  "send_failed",
  "sending",
] as const;

type PageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    message?: string;
    error?: string;
  }>;
};

type Introduction = {
  id: string;
  person_a_id: string;
  person_b_id: string;
  match_score: number;
  status: string;
  source: string;
  person_a_response: string;
  person_b_response: string;
  person_a_message_id: string | null;
  person_b_message_id: string | null;
  person_a_contact_message_id: string | null;
  person_b_contact_message_id: string | null;
  contacts_shared_at: string | null;
  send_error: string | null;
  contact_share_error: string | null;
  consent_retry_count: number;
  contact_retry_count: number;
  last_retry_at: string | null;
  expires_at: string;
  created_at: string;
};

type Person = {
  id: string;
  profile_code: string;
  full_name: string;
};

function statusTone(
  status: string
): "emerald" | "blue" | "red" | "amber" | "slate" {
  switch (status) {
    case "mutual_yes":
      return "emerald";
    case "pending":
      return "blue";
    case "declined":
      return "red";
    case "send_failed":
      return "amber";
    default:
      return "slate";
  }
}

function sourceTone(
  source: string
): "violet" | "sky" | "slate" {
  if (source === "weekly") {
    return "violet";
  }

  if (source === "on_demand") {
    return "sky";
  }

  return "slate";
}

export default async function IntroductionsPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const statusFilter = STATUS_OPTIONS.includes(
    (params.status ?? "") as (typeof STATUS_OPTIONS)[number]
  )
    ? (params.status ?? "")
    : "";

  const [introductionsResult, peopleResult] =
    await Promise.all([
      supabaseAdmin
        .from("match_introductions")
        .select(
          `
            id,
            person_a_id,
            person_b_id,
            match_score,
            status,
            source,
            person_a_response,
            person_b_response,
            person_a_message_id,
            person_b_message_id,
            person_a_contact_message_id,
            person_b_contact_message_id,
            contacts_shared_at,
            send_error,
            contact_share_error,
            consent_retry_count,
            contact_retry_count,
            last_retry_at,
            expires_at,
            created_at
          `
        )
        .order("created_at", { ascending: false })
        .limit(200),

      supabaseAdmin
        .from("persons")
        .select("id, profile_code, full_name"),
    ]);

  const databaseError =
    introductionsResult.error ?? peopleResult.error;

  const introductions = (introductionsResult.data ??
    []) as Introduction[];

  const people = (peopleResult.data ?? []) as Person[];

  const peopleById = new Map(
    people.map((person) => [person.id, person])
  );

  const qLower = q.toLocaleLowerCase();

  const matchingPersonIds = new Set(
    people
      .filter(
        (person) =>
          person.full_name
            .toLocaleLowerCase()
            .includes(qLower) ||
          person.profile_code
            .toLocaleLowerCase()
            .includes(qLower)
      )
      .map((person) => person.id)
  );

  const filteredIntroductions = introductions.filter(
    (introduction) => {
      const matchesStatus =
        !statusFilter || introduction.status === statusFilter;

      const matchesQuery =
        !q ||
        matchingPersonIds.has(introduction.person_a_id) ||
        matchingPersonIds.has(introduction.person_b_id);

      return matchesStatus && matchesQuery;
    }
  );

  const hasFilters = Boolean(q || statusFilter);

  return (
    <BackofficeShell
      title="Match Tracker"
      description="Track mutual introductions: consent responses, bounded retries and contact-sharing status."
    >
      {params.message && (
        <Alert tone="success">{params.message}</Alert>
      )}

      {params.error && <Alert tone="error">{params.error}</Alert>}

      {databaseError && (
        <Alert tone="error">
          Database error: {databaseError.message}
        </Alert>
      )}

      <Card>
        <form
          method="get"
          className="flex flex-col gap-4 lg:flex-row lg:items-start"
        >
          <div className="order-2 min-w-0 flex-1 lg:order-1">
            <label className="block sm:max-w-sm">
              <span className="text-sm font-medium text-slate-700">
                Status
              </span>

              <select
                name="status"
                defaultValue={statusFilter}
                className={`mt-1.5 ${selectClass}`}
              >
                <option value="">All statuses</option>

                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="order-1 flex w-full flex-col gap-2 lg:order-2 lg:w-64 lg:shrink-0">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Search person
              </span>

              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Name or profile code"
                className={`mt-1.5 ${inputClass}`}
              />
            </label>

            <div className="flex items-center gap-2">
              <button
                type="submit"
                aria-label="Apply filters"
                title="Apply filters"
                className={iconButtonClass}
              >
                <SearchIcon className="h-5 w-5" />
              </button>

              {hasFilters && (
                <Link
                  href="/backoffice/introductions"
                  className={`${secondaryButtonClass} h-11`}
                >
                  Clear
                </Link>
              )}
            </div>
          </div>
        </form>
      </Card>

      <p className="text-sm text-slate-600">
        Showing{" "}
        <span className="font-semibold text-slate-900">
          {filteredIntroductions.length}
        </span>{" "}
        of {introductions.length} recent{" "}
        {introductions.length === 1
          ? "introduction"
          : "introductions"}
      </p>

      {filteredIntroductions.length === 0 ? (
        <EmptyState
          title="No introductions found"
          description={
            hasFilters
              ? "No introductions match the current search and status filter."
              : "No mutual introductions have been created yet."
          }
        >
          {hasFilters && (
            <Link
              href="/backoffice/introductions"
              className={secondaryButtonClass}
            >
              Clear filters
            </Link>
          )}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <Heading>Created</Heading>
                  <Heading>Source</Heading>
                  <Heading>Person A</Heading>
                  <Heading>Person B</Heading>
                  <Heading>Score</Heading>
                  <Heading>Responses</Heading>
                  <Heading>Status</Heading>
                  <Heading>Details</Heading>
                  <Heading>Recovery</Heading>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredIntroductions.map((introduction) => {
                  const personA = peopleById.get(
                    introduction.person_a_id
                  );

                  const personB = peopleById.get(
                    introduction.person_b_id
                  );

                  const error =
                    introduction.send_error ??
                    introduction.contact_share_error;

                  const canRetryConsent =
                    introduction.status === "send_failed" &&
                    introduction.consent_retry_count <
                      MAX_RETRIES;

                  const canRetryContact =
                    introduction.status === "mutual_yes" &&
                    introduction.person_a_response === "yes" &&
                    introduction.person_b_response === "yes" &&
                    !introduction.contacts_shared_at &&
                    introduction.contact_retry_count <
                      MAX_RETRIES;

                  const showRetryInfo =
                    introduction.status === "send_failed" ||
                    (introduction.status === "mutual_yes" &&
                      !introduction.contacts_shared_at);

                  return (
                    <tr
                      key={introduction.id}
                      className="align-top transition-colors hover:bg-slate-50/70"
                    >
                      <Cell className="whitespace-nowrap text-slate-600">
                        {formatDateTime(
                          introduction.created_at
                        )}
                      </Cell>

                      <Cell>
                        <StatusBadge
                          tone={sourceTone(
                            introduction.source ?? "manual"
                          )}
                        >
                          {introduction.source ?? "manual"}
                        </StatusBadge>
                      </Cell>

                      <Cell>
                        <div className="font-semibold text-slate-900">
                          {personA?.full_name ?? "Deleted"}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {personA?.profile_code ?? "—"}
                        </div>
                      </Cell>

                      <Cell>
                        <div className="font-semibold text-slate-900">
                          {personB?.full_name ?? "Deleted"}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {personB?.profile_code ?? "—"}
                        </div>
                      </Cell>

                      <Cell className="font-semibold">
                        {introduction.match_score}%
                      </Cell>

                      <Cell>
                        <div className="whitespace-nowrap">
                          A:{" "}
                          <span className="font-medium">
                            {introduction.person_a_response}
                          </span>
                        </div>
                        <div className="whitespace-nowrap">
                          B:{" "}
                          <span className="font-medium">
                            {introduction.person_b_response}
                          </span>
                        </div>
                      </Cell>

                      <Cell>
                        <StatusBadge
                          tone={statusTone(
                            introduction.status
                          )}
                        >
                          {introduction.status}
                        </StatusBadge>
                      </Cell>

                      <Cell className="max-w-sm whitespace-normal">
                        {error ? (
                          <span className="text-red-700">
                            {error}
                          </span>
                        ) : introduction.contacts_shared_at ? (
                          <span className="text-emerald-700">
                            Contacts shared{" "}
                            {formatDateTime(
                              introduction.contacts_shared_at
                            )}
                          </span>
                        ) : (
                          <span className="text-slate-500">
                            Expires{" "}
                            {formatDateTime(
                              introduction.expires_at
                            )}
                          </span>
                        )}

                        {introduction.last_retry_at && (
                          <div className="mt-1 text-xs text-slate-500">
                            Last retry{" "}
                            {formatDateTime(
                              introduction.last_retry_at
                            )}
                          </div>
                        )}
                      </Cell>

                      <Cell className="whitespace-normal">
                        {canRetryConsent && (
                          <form
                            action={retryConsent.bind(
                              null,
                              introduction.id
                            )}
                          >
                            <button
                              type="submit"
                              className="whitespace-nowrap rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-600"
                            >
                              Retry consent (
                              {introduction.consent_retry_count}/
                              {MAX_RETRIES})
                            </button>

                            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                              Sends only the consent message that
                              has no Meta message ID yet.
                            </p>
                          </form>
                        )}

                        {canRetryContact && (
                          <form
                            action={retryContactShare.bind(
                              null,
                              introduction.id
                            )}
                          >
                            <button
                              type="submit"
                              className="whitespace-nowrap rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
                            >
                              Retry contact share (
                              {introduction.contact_retry_count}/
                              {MAX_RETRIES})
                            </button>

                            <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                              Sends only the missing contact message
                              after mutual Yes.
                            </p>
                          </form>
                        )}

                        {showRetryInfo &&
                          !canRetryConsent &&
                          !canRetryContact && (
                            <span className="text-xs text-slate-500">
                              {introduction.status ===
                                "send_failed" &&
                              introduction.consent_retry_count >=
                                MAX_RETRIES
                                ? "Consent retry limit reached."
                                : introduction.contact_retry_count >=
                                    MAX_RETRIES
                                  ? "Contact retry limit reached."
                                  : "No automatic retry available."}
                            </span>
                          )}
                      </Cell>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </BackofficeShell>
  );
}

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <th className="whitespace-nowrap px-5 py-3 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-slate-500">
      {children}
    </th>
  );
}

function Cell({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <td
      className={`whitespace-nowrap px-5 py-4 text-sm text-slate-700 ${className}`}
    >
      {children}
    </td>
  );
}
