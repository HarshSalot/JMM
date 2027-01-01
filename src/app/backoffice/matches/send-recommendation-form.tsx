"use client";

import { useFormStatus } from "react-dom";
import { sendRecommendation } from "./actions";

type Props = {
  selectedPersonId: string;
  candidateId: string;
  recipientRole: "personA" | "candidate";
  recipientName: string;
  variant?: "primary" | "secondary";
};

const primaryClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60";

const secondaryClass =
  "inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-60";

function SubmitButton({
  label,
  pendingLabel,
  className,
}: {
  label: string;
  pendingLabel: string;
  className: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

export function SendRecommendationForm({
  selectedPersonId,
  candidateId,
  recipientRole,
  recipientName,
  variant = "secondary",
}: Props) {
  return (
    <form action={sendRecommendation} className="w-full">
      <input
        type="hidden"
        name="selectedPersonId"
        value={selectedPersonId}
      />

      <input
        type="hidden"
        name="candidateId"
        value={candidateId}
      />

      <input
        type="hidden"
        name="recipientRole"
        value={recipientRole}
      />

      <SubmitButton
        label={`Send to ${recipientName}`}
        pendingLabel={`Sending to ${recipientName}...`}
        className={
          variant === "primary"
            ? primaryClass
            : secondaryClass
        }
      />
    </form>
  );
}
