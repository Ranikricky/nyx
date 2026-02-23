import { ImageResponse } from "next/og";

export const runtime = "edge";
export const contentType = "image/png";
export const size = {
  width: 180,
  height: 180
};

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background: "linear-gradient(155deg,#050308 0%,#120614 56%,#170916 100%)"
        }}
      >
        <div
          style={{
            width: 122,
            height: 122,
            borderRadius: 999,
            border: "2px solid rgba(255,0,127,.9)",
            boxShadow: "0 0 26px rgba(255,0,127,.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <div
            style={{
              width: 62,
              height: 74,
              borderRadius: "52% 48% 56% 44%",
              background: "rgba(255,240,250,.95)",
              transform: "rotate(-12deg)",
              position: "relative"
            }}
          >
            <div
              style={{
                width: 30,
                height: 42,
                borderRadius: "60% 40% 50% 50%",
                background: "rgba(24,15,29,.86)",
                position: "absolute",
                bottom: 2,
                left: 12
              }}
            />
          </div>
        </div>
      </div>
    ),
    {
      ...size
    }
  );
}
