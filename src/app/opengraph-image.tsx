import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name} (aka ${profile.nickname}) — ${profile.title}`;
export const size = { width: 1200, height: 630 };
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
          backgroundColor: "#F5F1E8",
          padding: "64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: 26,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#174B38",
            fontFamily: "monospace",
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              backgroundColor: "#174B38",
              display: "flex",
            }}
          />
          {profile.roleLine}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 92,
              lineHeight: 1.04,
              color: "#191C19",
              fontFamily: "Georgia, serif",
            }}
          >
            {profile.name}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: 34,
              fontStyle: "italic",
              color: "#174B38",
              fontFamily: "Georgia, serif",
            }}
          >
            aka {profile.nickname} — I build thoughtful software.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "2px solid #D8D1C5",
            paddingTop: 22,
            fontSize: 22,
            color: "#65665C",
            fontFamily: "monospace",
          }}
        >
          <span>unnamed-profile.vercel.app</span>
          <span>Frontend · Full-stack · Solana / Web3</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
