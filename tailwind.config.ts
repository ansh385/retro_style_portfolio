import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { black: "#000000", white: "#FFFFFF" },
      fontFamily: {
        pixel: ["'Press Start 2P'", "monospace"],
        term: ["'VT323'", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
