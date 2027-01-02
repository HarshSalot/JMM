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

export const dynamic = "force-dynamic";

type MessageLog = {
  id: string;
  recipient_person_id: string;
  candidate_person_id: string;
  match_score: number;
  status: "pending" | "sent" | "failed";
  template_name: string;
  recipient_phone_last4: string;
  meta_message_id: string | null;
  error_message: string | null;
  created_at: string;
  sent_at: string | null;
};

type PersonSummary = {
  id: string;
  profile_code: string;
  full_name: string;
};

const STATUS_OPTIONS = ["pending", "sent", "failed"] as const;

type PageProps = {
  searchParams: Promise<{
    q?: string;
    status?: string;
    from?: string;
    to?: string;
  }>;
};

function isValidDateInput(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(new Date(`${value}T00:00:00.000Z`).getTime())
  );
}

export default async function MessagesPage({
  searchParams,
}: PageProps) {
  const params = await searchParams;

  const q = (params.q ?? "").trim();
  const statusFilter = STATUS_OPTIONS.includes(
    (params.status ?? "") as (typeof STATUS_OPTIONS)[number]
  )
    ? (params.status ?? "")
    : "";

  const rawFrom = (params.from ?? "").trim();
  const rawTo = (params.to ?? "").trim();
  const fromDate = isValidDateInput(rawFrom) ? rawFrom : "";
  const toDate = isValidDateInput(rawTo) ? rawTo : "";

  const peopleResult = await supabaseAdmin
    .from("persons")
    .select("id, profile_code, full_name");

  if (peopleResult.error) {
    throw new Error(peopleResult.error.message);
  }

  const people = (peopleResult.data ?? []) as PersonSummary[];

  const peopleById = new Map(
    people.map((person) => [person.id, person])
  );

  const qLower = q.toLocaleLowerCase();

  const matchingPersonIds = people
    .filter(
      (person) =>
        person.full_name
          .toLocaleLowerCase()
          .includes(qLower) ||
        person.profile_code
          .toLocaleLowerCase()
          .includes(qLower)
    )
    .map((person) => person.id);

  let logs: MessageLog[] = [];
  let logsError: string | null = null;

  if (!q || matchingPersonIds.length > 0) {
    let query = supabaseAdmin
      .from("whatsapp_message_logs")
      .select(
        `
          id,
          recipient_person_id,
          candidate_person_id,
          match_score,
          status,
          template_name,
          recipient_phone_last4,
          meta_message_id,
          error_message,
          created_at,
          sent_at
        `
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (statusFilter) {
      query = query.eq("status", statusFilter);
    }

    if (fromDate) {
      query = query.gte(
        "created_at",
        new Date(`${fromDate}T00:00:00.000Z`).toISOString()
      );
    }

    if (toDate) {
      query = query.lte(
        "created_at",
        new Date(`${toDate}T23:59:59.999Z`).toISOString()
      );
    }

    if (q) {
      const ids = matchingPersonIds.join(",");

      query = query.or(
        `recipient_person_id.in.(${ids}),candidate_person_id.in.(${ids})`
      );
    }

    const logsResult = await query;

    if (logsResult.error) {
      logsError = logsResult.error.message;
    } else {
      logs = (logsResult.data ?? []) as MessageLog[];
    }
  }

  const hasFilters = Boolean(
    q || statusFilter || fromDate || toDate
  );

  return (
    <BackofficeShell
      title="Message History"
      description="Latest 100 matching WhatsApp message attempts. Full phone numbers and message contents are not stored here."
    >
      {logsError && (
        <Alert tone="error">
          Database error: {logsError}
        </Alert>
      )}

      <Card>
        <form
          method="get"
          className="flex flex-col gap-4 lg:flex-row lg:items-start"
        >
          <div className="order-2 grid min-w-0 flex-1 gap-3 sm:grid-cols-3 lg:order-1">
            <label className="block">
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

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                From
              </span>

              <input
                type="date"
                name="from"
                defaultValue={fromDate}
                className={`mt-1.5 ${inputClass}`}
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                To
              </span>

              <input
                type="date"
                name="to"
                defaultValue={toDate}
                className={`mt-1.5 ${inputClass}`}
              />
            </label>
          </div>

          <div className="order-1 flex w-full flex-col gap-2 lg:order-2 lg:w-64 lg:shrink-0">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">
                Search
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
                  href="/backoffice/messages"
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
          {logs.length}
        </span>{" "}
        matching{" "}
        {logs.length === 1 ? "message" : "messages"}
      </p>

      {logs.length === 0 ? (
        <EmptyState
          title="No messages found"
          description={
            hasFilters
              ? "No WhatsApp messages match the current search and filters."
              : "No WhatsApp messages have been attempted yet."
          }
        >
          {hasFilters && (
            <Link
              href="/backoffice/messages"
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
                  <Heading>Attempted</Heading>
                  <Heading>Recipient</Heading>
                  <Heading>Candidate</Heading>
                  <Heading>Score</Heading>
                  <Heading>Phone</Heading>
                  <Heading>Status</Heading>
                  <Heading>Details</Heading>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => {
                  const recipient = peopleById.get(
                    log.recipient_person_id
                  );

                  const candidate = peopleById.get(
                    log.candidate_person_id
                  );

                  return (
                    <tr
                      key={log.id}
                      className="align-top transition-colors hover:bg-slate-50/70"
                    >
                      <Cell className="whitespace-nowrap text-slate-600">
                        {formatDateTime(log.created_at)}
                      </Cell>

                      <Cell>
                        <div className="font-semibold text-slate-900">
                          {recipient?.full_name ??
                            "Deleted profile"}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {recipient?.profile_code ?? "—"}
                        </div>
                      </Cell>

                      <Cell>
                        <div className="font-semibold text-slate-900">
                          {candidate?.full_name ??
                            "Deleted profile"}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {candidate?.profile_code ?? "—"}
                        </div>
                      </Cell>

                      <Cell className="font-semibold">
                        {log.match_score}%
                      </Cell>

                      <Cell className="whitespace-nowrap text-slate-600">
                        •••• {log.recipient_phone_last4}
                      </Cell>

                      <Cell>
                        <StatusBadge
                          tone={
                            log.status === "sent"
                              ? "emerald"
                              : log.status === "failed"
                                ? "red"
                                : "amber"
                          }
                        >
                          {log.status}
                        </StatusBadge>
                      </Cell>

                      <Cell className="max-w-sm whitespace-normal text-slate-600">
                        {log.error_message ? (
                          <span className="text-red-700">
                            {log.error_message}
                          </span>
                        ) : log.meta_message_id ? (
                          <span title={log.meta_message_id}>
                            Meta ID: …
                            {log.meta_message_id.slice(-16)}
                          </span>
                        ) : (
                          "Waiting for result"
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
