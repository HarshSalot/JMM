"use client";

import { useFormStatus } from "react-dom";
import { createMutualIntroduction } from "./mutual-introduction-actions";

type Props = {
  personAId: string;
  personBId: string;
  matchScore: number;
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Sending to both..." : "Send mutual request"}
    </button>
  );
}

export function SendMutualIntroductionForm({
  personAId,
  personBId,
  matchScore,
}: Props) {
  const action = createMutualIntroduction.bind(
    null,
    personAId,
    personBId,
    matchScore
  );

  return (
    <form action={action} className="w-full">
      <SubmitButton />
    </form>
  );
}
