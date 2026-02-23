import { ImageResponse } from "next/og";

export const runtime = "edge";
export const contentType = "image/png";
export const size = {
  width: 512,
  height: 512
};

export default function Icon() {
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
          background:
            "radial-gradient(circle at 20% 15%, rgba(255,45,170,.35), transparent 38%), linear-gradient(155deg,#050308 0%,#120614 56%,#170916 100%)"
        }}
      >
        <div
          style={{
            width: 360,
            height: 360,
            borderRadius: 999,
            border: "3px solid rgba(255,0,127,.9)",
            boxShadow: "0 0 50px rgba(255,0,127,.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}
        >
          <div
            style={{
              width: 190,
              height: 230,
              borderRadius: "52% 48% 56% 44%",
              background: "rgba(255,240,250,.94)",
              transform: "rotate(-12deg)",
              position: "relative"
            }}
          >
            <div
              style={{
                width: 90,
                height: 126,
                borderRadius: "60% 40% 50% 50%",
                background: "rgba(24,15,29,.86)",
                position: "absolute",
                bottom: 8,
                left: 36
              }}
            />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 62,
            fontSize: 56,
            color: "#FFE9F7"
          }}
        >
          ★
        </div>
      </div>
    ),
    {
      ...size
    }
  );
}
