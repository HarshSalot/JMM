export function BrandMark({
  className = "h-10 w-10",
}: {
  className?: string;
}) {
  return (
    <span
      className={`${className} relative grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-sm ring-1 ring-emerald-900/10`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="h-[62%] w-[62%]"
      >
        <path
          d="M16 5.5c3 4 3.4 8.4 0 12.9-3.4-4.5-3-8.9 0-12.9Z"
          fill="currentColor"
        />
        <path
          d="M15.2 18.8C9.7 18 6.2 14.7 5.5 9.4c4.8.2 8.4 2.8 9.7 9.4Z"
          fill="currentColor"
          opacity=".82"
        />
        <path
          d="M16.8 18.8c5.5-.8 9-4.1 9.7-9.4-4.8.2-8.4 2.8-9.7 9.4Z"
          fill="currentColor"
          opacity=".82"
        />
        <path
          d="M5.5 18.4c2.2 2.4 6 3.6 10.5 3.6s8.3-1.2 10.5-3.6c-1.6 4.5-5.4 6.8-10.5 6.8S7.1 22.9 5.5 18.4Z"
          fill="currentColor"
          opacity=".65"
        />
      </svg>
    </span>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <BrandMark />
      <span className="text-xl font-semibold tracking-tight text-slate-900">
        Jain Match
      </span>
    </span>
  );
}
