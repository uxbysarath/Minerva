import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] });

const FALLBACK_SITE = "https://minerva.presdinworks.in";

// A malformed NEXT_PUBLIC_SITE_URL (empty, missing "https://", stray quotes)
// must never take the whole app down, so fall back instead of throwing.
function siteUrl(): URL {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/^["']|["']$/g, "");
  for (const candidate of [raw, raw && `https://${raw}`]) {
    if (!candidate) continue;
    try {
      return new URL(candidate);
    } catch {}
  }
  return new URL(FALLBACK_SITE);
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: "Minerva", template: "%s · Minerva" },
  description:
    "A simple, clean book tracker. Three shelves, one public page, nothing else.",
  openGraph: { siteName: "Minerva", type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#faf8f4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${lora.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
