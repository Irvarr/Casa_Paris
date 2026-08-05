import { ImageResponse } from "next/og";

import { getResultByToken } from "@/lib/quiz/queries";

export const runtime = "nodejs";

const WIDTH = 1200;
const HEIGHT = 630;

/**
 * Per-result OG image, so a shared link previews the archetype rather than a
 * generic site card. Falls back to plain branding if the token is unknown —
 * an OG endpoint should never 500 into a broken preview.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const result = await getResultByToken(token).catch(() => null);

  const eyebrow = result ? result.quizTitle : "Casa Paris";
  const title = result ? result.outcome.title : "Casa Paris";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#fdf8f5",
          color: "#2b2320",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: "#7d6f68",
          }}
        >
          {eyebrow}
        </div>
        <div style={{ fontSize: 84, lineHeight: 1.1, marginTop: 32 }}>
          {title}
        </div>
        <div
          style={{
            marginTop: 48,
            height: 6,
            width: 160,
            background: "#c08a6b",
          }}
        />
        <div style={{ fontSize: 30, marginTop: 40, color: "#7d6f68" }}>
          casaparis.com
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT },
  );
}
