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
      className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending
        ? "Sending to both..."
        : "Send to both for consent"}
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
    matchScore,
  );

  return (
    <form action={action}>
      <SubmitButton />
    </form>
  );
}