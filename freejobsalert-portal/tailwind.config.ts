import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          navy: "#0F2942",
          blue: "#1D4ED8",
          emerald: "#059669",
          amber: "#D97706",
          red: "#DC2626",
        },
        fja: {
          navy: "#0F2942",
          navyDark: "#0A1D30",
          red: "#DC2626",
          yellow: "#FFFBEB",
          yellowBorder: "#D97706",
          link: "#1D4ED8",
        },
      },
    },
  },
  plugins: [],
};

export default config;
