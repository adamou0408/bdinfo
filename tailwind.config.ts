import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // aixmoment logo blues — trustworthy, industrial B2B palette
        brand: {
          50: "#EEF6FC",
          100: "#D6EAF8",
          500: "#008CD6",
          700: "#00488D",
          900: "#00284F",
        },
        ink: { 900: "#0F1B2A", 700: "#334155", 500: "#64748B" },
      },
      fontFamily: {
        sans: ["Inter", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
