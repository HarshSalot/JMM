export default function MatchBiodataNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700">
          Jain Match
        </p>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">
          This biodata link is unavailable
        </h1>

        <p className="mt-3 text-sm text-slate-600">
          The link may have expired after 7 days or is not valid.
          Please ask the person who shared it with you for a new
          link.
        </p>
      </div>
    </main>
  );
}
