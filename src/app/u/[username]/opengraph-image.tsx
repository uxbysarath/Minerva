import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPublicProfile } from "@/lib/profile";

export const alt = "Minerva shelves";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 300;

export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const data = await getPublicProfile(username);
  const svg = await readFile(path.join(process.cwd(), "public", "icon.svg"), "utf8");
  const icon = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  const name = data?.profile.display_name || `@${username}`;
  const count = (s: string) => data?.items.filter((i) => i.status === s).length ?? 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: 80,
          background: "#eef3fb",
          color: "#1f2a44",
          fontFamily: "Georgia, serif",
        }}
      >
        <img src={icon} width={260} height={260} alt="" />
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 70 }}>
          <div style={{ fontSize: 76, lineHeight: 1.1 }}>{name}</div>
          <div style={{ fontSize: 34, marginTop: 18, color: "#6c7389", fontFamily: "sans-serif" }}>
            {count("read")} read · {count("reading")} reading · {count("want")} to read
          </div>
          <div style={{ fontSize: 28, marginTop: 40, color: "#8f5d0c", fontFamily: "sans-serif" }}>
            Minerva
          </div>
        </div>
      </div>
    ),
    size,
  );
}
