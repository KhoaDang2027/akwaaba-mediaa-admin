import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#4f46e5",
          dark: "#3730a3",
        },
      },
      boxShadow: {
        panel: "0 1px 2px rgba(15, 23, 42, 0.06), 0 6px 18px rgba(15, 23, 42, 0.06)",
      },
    },
  },
  plugins: [],
  safelist: [
    // Radix UI sets data-[state=active] on DOM nodes at runtime.
    // These classes must be in safelist or Tailwind purges them in production.
    { pattern: /data-\[state=active\]:bg-white/ },
    { pattern: /data-\[state=active\]:text-slate-950/ },
    { pattern: /data-\[state=active\]:shadow-sm/ },
  ],
};

export default config;
