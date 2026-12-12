"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

export default function Cover({
  url,
  title,
  className = "",
  priority = false,
}: {
  url: string | null;
  title: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-md bg-card shadow-[0_1px_2px_rgba(31,42,68,0.12)] ${className}`}
    >
      <div className="absolute inset-0 flex items-center justify-center p-2 text-center font-serif text-xs leading-snug text-muted">
        {title}
      </div>
      {url && !failed && (
        <img
          src={url}
          alt={title}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          width={180}
          height={270}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full bg-card object-cover"
          referrerPolicy="no-referrer"
        />
      )}
    </div>
  );
}
