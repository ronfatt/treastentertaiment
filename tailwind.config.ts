import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-manrope)", "sans-serif"],
        display: ["var(--font-bebas)", "sans-serif"]
      },
      colors: {
        canvas: "#05080f",
        panel: "#0f1729",
        accent: "#ff6d3f",
        muted: "#9ca8bc"
      },
      boxShadow: {
        glow: "0 10px 40px rgba(255, 109, 63, 0.22)"
      },
      maxWidth: {
        app: "1200px"
      }
    }
  },
  plugins: []
};

export default config;
