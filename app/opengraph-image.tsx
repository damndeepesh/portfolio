import { ImageResponse } from "next/og";
import { siteIdentity } from "@/data/site";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#08090A",
          color: "#F7F8F8",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            letterSpacing: "0.04em",
            color: "#9EA4B0",
          }}
        >
          <span>{siteIdentity.role} · {siteIdentity.company}</span>
          <span style={{ color: "#828FFF" }}>Portfolio</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 108, fontWeight: 500, letterSpacing: "-0.04em", lineHeight: 0.94 }}>
            {siteIdentity.name}
          </div>
          <div style={{ fontSize: 30, color: "#9EA4B0", maxWidth: 880, lineHeight: 1.35 }}>
            Building MagOneAI at Magure alongside open-source tools Recalla and Vantage.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #23252A",
            paddingTop: 24,
            fontSize: 22,
            color: "#757A85",
          }}
        >
          <span>{siteIdentity.url.replace("https://", "")}</span>
          <span>@{siteIdentity.handle}</span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
