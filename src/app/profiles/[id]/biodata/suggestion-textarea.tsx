"use client";

import { useState } from "react";

type SuggestionTextareaProps = {
  id: string;
  name: string;
  defaultValue: string;
  suggestions: readonly string[];
  placeholder: string;
  rows?: number;
  required?: boolean;
  className: string;
};

function normalizeToken(value: string) {
  return value.trim().toLocaleLowerCase();
}

export function SuggestionTextarea({
  id,
  name,
  defaultValue,
  suggestions,
  placeholder,
  rows = 3,
  required = false,
  className,
}: SuggestionTextareaProps) {
  const [value, setValue] = useState(defaultValue);

  function addSuggestion(suggestion: string) {
    setValue((current) => {
      const trimmed = current.trim();
      const existing = trimmed
        .split(",")
        .map(normalizeToken)
        .filter(Boolean);

      if (
        existing.includes(normalizeToken(suggestion))
      ) {
        return current;
      }

      if (!trimmed) {
        return suggestion;
      }

      return `${trimmed.replace(/[,\s]+$/, "")}, ${suggestion}`;
    });
  }

  return (
    <div>
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className={className}
      />

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-slate-500">
          Suggestions:
        </span>

        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => addSuggestion(suggestion)}
            className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
          >
            + {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}
