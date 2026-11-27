import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        crm: {
          sidebar: "#0f172a",
          "sidebar-hover": "#1e293b",
          "sidebar-active": "#3b82f6",
          navy: "#0a0f1d",
          primary: "#2563eb",
          "primary-hover": "#1d4ed8",
          success: "#10b981",
          warning: "#f59e0b",
          danger: "#ef4444",
          surface: "#ffffff",
          bg: "#f8fafc",
          border: "#e2e8f0",
          muted: "#64748b",
        },
      },
    },
  },
  plugins: [],
};
export default config;
