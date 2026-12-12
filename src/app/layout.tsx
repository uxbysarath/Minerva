import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] });

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "https://minerva.presdinworks.in";

export const metadata: Metadata = {
  metadataBase: new URL(site),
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
