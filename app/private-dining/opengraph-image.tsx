import { ImageResponse } from "next/og";

export const alt = "Casa Lucia private dining in North Sydney";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "#8f3f1d",
          color: "#F6EFE4",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 6, textTransform: "uppercase" }}>
          Casa Lucia · Neutral Bay
        </div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 24, lineHeight: 1.1 }}>
          Private dining in North Sydney
        </div>
        <div style={{ fontSize: 32, marginTop: 28 }}>
          Seats 24–90 · Set menus from A$85
        </div>
      </div>
    ),
    size,
  );
}
