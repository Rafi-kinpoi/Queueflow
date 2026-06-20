import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        coal: "#120f0d",
        charcoal: "#1c1714",
        ember: "#f97316",
        flame: "#fb923c",
        cream: "#fff7ed",
      },
      boxShadow: {
        glow: "0 0 40px rgba(249, 115, 22, 0.24)",
      },
    },
  },
  plugins: [],
};

export default config;
