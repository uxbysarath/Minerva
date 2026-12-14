import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import SiteNav from "@/components/SiteNav";
import { getViewer } from "@/lib/auth";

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
  themeColor: "#eef3fb",
};

/** Impact (AbeBooks affiliate) site script. Only an https://utt.impactcdn.com/ address is ever injected. */
function impactSnippet(): string | null {
  const src = (process.env.NEXT_PUBLIC_IMPACT_SCRIPT ?? "").trim();
  if (!/^https:\/\/utt\.impactcdn\.com\/[A-Za-z0-9._-]+\.js$/.test(src)) return null;
  return `(function(i,m,p,a,c,t){c.ire_o=p;c[p]=c[p]||function(){(c[p].a=c[p].a||[]).push(arguments)};t=a.createElement(m);var z=a.getElementsByTagName(m)[0];t.async=1;t.src=i;z.parentNode.insertBefore(t,z)})(${JSON.stringify(src)},'script','impactStat',document,window);impactStat('transformLinks');impactStat('trackImpression');`;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const impact = impactSnippet();
  const viewer = await getViewer();
  return (
    <html lang="en" className={`${inter.variable} ${lora.variable}`}>
      {impact && (
        <head>
          <script type="text/javascript" dangerouslySetInnerHTML={{ __html: impact }} />
        </head>
      )}
      <body className="min-h-dvh">
        <SiteNav initialUsername={viewer?.profile?.username ?? null} />
        {children}
        <footer className="mx-auto max-w-6xl px-5 pb-28 pt-4 text-sm text-muted sm:pb-10">
          <a href="/copyright" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            Copyright and takedown
          </a>
        </footer>
      </body>
    </html>
  );
}
