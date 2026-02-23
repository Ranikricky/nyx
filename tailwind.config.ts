import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        blush: "#FFE4EC",
        card: "#FFD6E4",
        neon: "#FF007F",
        glow: "#FF2DAA",
        ink: "#2A1B24",
        muted: "#6A4E5F"
      },
      boxShadow: {
        neon: "0 0 28px rgba(255, 45, 170, 0.35)",
        neonStrong: "0 0 40px rgba(255, 45, 170, 0.55)"
      },
      animation: {
        pulseSoft: "pulseSoft 2s ease-in-out infinite",
        breathe: "breathe 3s ease-in-out infinite"
      },
      keyframes: {
        pulseSoft: {
          "0%, 100%": { opacity: "0.7" },
          "50%": { opacity: "1" }
        },
        breathe: {
          "0%, 100%": { transform: "scale(1)", boxShadow: "0 0 24px rgba(255,45,170,0.35)" },
          "50%": { transform: "scale(1.04)", boxShadow: "0 0 35px rgba(255,45,170,0.55)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
