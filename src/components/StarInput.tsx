"use client";

import { useState } from "react";

export default function StarInput({ name, initial }: { name: string; initial: number | null }) {
  const [value, setValue] = useState(initial ?? 0);
  return (
    <div className="flex items-center gap-1">
      <input type="hidden" name={name} value={value || ""} />
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => setValue(value === n ? 0 : n)}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          aria-pressed={n <= value}
          className="p-1 transition active:scale-90"
        >
          <svg width="30" height="30" viewBox="0 0 20 20">
            <path
              d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15l-5.3 3 1.1-6L1.4 7.8l6-.8z"
              fill={n <= value ? "#e8a33d" : "none"}
              stroke={n <= value ? "#e8a33d" : "#cfc8b8"}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      ))}
    </div>
  );
}
