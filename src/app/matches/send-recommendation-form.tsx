import { sendRecommendation } from "./actions";

type SendRecommendationFormProps = {
  selectedPersonId: string;
  selectedPersonName: string;
  candidateId: string;
};

export function SendRecommendationForm({
  selectedPersonId,
  selectedPersonName,
  candidateId,
}: SendRecommendationFormProps) {
  return (
    <form action={sendRecommendation}>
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

      <button
        type="submit"
        className="rounded-lg bg-emerald-700 px-4 py-2.5 font-semibold text-white hover:bg-emerald-800"
      >
        Send recommendation to {selectedPersonName}
      </button>

      <p className="mt-2 text-xs text-slate-500">
        This sends immediately to Person A&apos;s stored
        WhatsApp number.
      </p>
    </form>
  );
}