import type { Status } from "@/lib/types";

/** One recognisable picture per shelf, so nobody has to read to know where a book is. */
export const STATUS_COLOR: Record<Status, string> = {
  want: "#2f5f99", // bookmark: blue
  reading: "#b26a00", // open book: amber (dark enough to read on paper)
  read: "#22794a", // check: green
};

export default function StatusIcon({
  status,
  size = 24,
  color,
  filled = false,
  className,
}: {
  status: Status;
  size?: number;
  color?: string;
  filled?: boolean;
  className?: string;
}) {
  const c = color ?? "currentColor";
  const fill = filled ? c : "none";
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: c,
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };
  if (status === "want") {
    return (
      <svg {...common}>
        <path d="M6.5 3.5h11a1 1 0 0 1 1 1v16.2l-6.500-3.900-6.500 3.900V4.500a1 1 0 0 1 1-1z" fill={fill} fillOpacity={filled ? 0.18 : 0} />
        <path d="M12 8v5M9.500 10.500h5" />
      </svg>
    );
  }
  if (status === "reading") {
    return (
      <svg {...common}>
        <path d="M2.500 5.500C5 4 8.500 4.200 12 6.200c3.500-2 7-2.200 9.500-.7V19c-2.500-1.500-6-1.300-9.500.7C8.500 17.700 5 17.500 2.500 19z" fill={fill} fillOpacity={filled ? 0.18 : 0} />
        <path d="M12 6.200v13.500" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" fill={fill} fillOpacity={filled ? 0.18 : 0} />
      <path d="m8 12.300 2.700 2.700L16.200 9.500" />
    </svg>
  );
}
