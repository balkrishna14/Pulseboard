import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F8FAFC",
        canvas: "#F1F5F9",
        surface: "#FFFFFF",
        "surface-hover": "#F8FAFC",
        "surface-elevated": "#FFFFFF",
        border: "#E2E8F0",
        "border-subtle": "#F1F5F9",
        "border-hover": "#CBD5E1",
        muted: "#64748B",
        "muted-light": "#475569",
        foreground: "#0F172A",
        brand: {
          50: "#F0F9FF",
          400: "#38BDF8",
          500: "#0284C7",
          600: "#0369A1",
        },
        status: {
          healthy: "#059669",
          degraded: "#D97706",
          down: "#E11D48",
          paused: "#64748B",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          '"Liberation Mono"',
          '"Courier New"',
          "monospace",
        ],
      },
      boxShadow: {
        sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        card: "0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)",
        elevated: "0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
