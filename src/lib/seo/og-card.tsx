import { ImageResponse } from "next/og";

const flag = "#f2a516";

/** The shared social preview card: one title on brand green under paper flags. */
export function ogCard({ eyebrow, title }: { eyebrow: string; title: string }) {
  const size = title.length > 70 ? 58 : title.length > 40 ? 70 : 88;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#17503f",
          color: "#ffffff",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex" }}>
          {["#b81458", flag, "#fdeaf1", "#b81458", flag, "#fdeaf1", "#b81458", flag].map(
            (color, index) => (
              <div
                key={index}
                style={{
                  width: 150,
                  height: 64,
                  background: color,
                  borderBottomLeftRadius: 75,
                  borderBottomRightRadius: 75,
                }}
              />
            ),
          )}
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            padding: "0 80px 40px",
          }}
        >
          <div style={{ fontSize: 30, color: "#fdeaf1" }}>{eyebrow}</div>
          <div style={{ fontSize: size, lineHeight: 1.12, marginTop: 24 }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", padding: "0 80px 56px", fontSize: 34 }}>
          Casa Paris
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800" },
    },
  );
}
