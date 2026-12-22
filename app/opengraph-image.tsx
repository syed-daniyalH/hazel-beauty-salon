import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Hazel Beauty Salon — Johar Town, Lahore";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "linear-gradient(135deg, #070707 0%, #121212 50%, #1a1206 100%)",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              width: "80px",
              height: "2px",
              background: "linear-gradient(90deg, transparent, #c99a38, transparent)",
            }}
          />
          <div
            style={{
              fontSize: "72px",
              fontWeight: 700,
              color: "#f7f2e8",
              letterSpacing: "-2px",
              lineHeight: 1,
            }}
          >
            Hazel
          </div>
          <div
            style={{
              fontSize: "18px",
              fontWeight: 400,
              color: "#e1bb62",
              letterSpacing: "8px",
              textTransform: "uppercase" as const,
            }}
          >
            Beauty Salon
          </div>
          <div
            style={{
              width: "80px",
              height: "2px",
              background: "linear-gradient(90deg, transparent, #c99a38, transparent)",
            }}
          />
          <div
            style={{
              marginTop: "24px",
              fontSize: "16px",
              color: "rgba(247, 242, 232, 0.6)",
              letterSpacing: "3px",
              textTransform: "uppercase" as const,
            }}
          >
            Johar Town · Lahore · Pakistan
          </div>
          <div
            style={{
              marginTop: "8px",
              fontSize: "14px",
              color: "rgba(247, 242, 232, 0.4)",
              letterSpacing: "1px",
            }}
          >
            Hair · Skin · Makeup · Bridal · By Appointment
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
