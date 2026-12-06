import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ─── Light theme surface hierarchy ───
        surface: {
          50:  "#ffffff",
          100: "#f9fafb",
          200: "#f3f4f6",
          300: "#e5e7eb",
          400: "#d1d5db",
        },
        // ─── Night Showroom design system (2026-12-06) ───
        // The same tokens as src/app/showroom.css. The first groups are fixed;
        // well / card / plate / line / price / cod / ink are CSS variables
        // that the theme toggle (html.dark, "Lights off") swaps, so use them
        // inside wells instead of dark: variants. Variable colours take no
        // opacity modifier (bg-card/50 does not work).
        carbon: {
          950: "#060709", // deepest black: announcement line, hero base, footer
          900: "#0B0D11", // page background, header, drawers
          850: "#11141A", // raised dark surface
          800: "#181C24", // hover on dark rows
          750: "#1B2029", // end stop of dark gradients
          700: "#232833", // pressed / selected on dark
          600: "#2A303B",
        },
        chrome: { 50: "#F5F7FA", 200: "#D5DAE1", 400: "#A3ABB8", 500: "#8A93A1" }, // text on dark
        race: { DEFAULT: "#E10600", 700: "#B80500", 500: "#FF2E20", 400: "#FF4A3D", 300: "#FF6A5E" },
        led: { DEFAULT: "#EAF4FF", blue: "#9CCBFF" },
        well: "var(--ns-well)",
        card: "var(--ns-card)",
        plate: "var(--ns-plate)",
        line: "var(--ns-line)",
        price: "var(--ns-price)",
        cod: "var(--ns-cod)",
        ink: { DEFAULT: "var(--ns-ink)", 2: "var(--ns-ink2)", 3: "var(--ns-ink3)" },
        // ─── Brand red (older utility names, now the racing red) ───
        red: {
          600: "#E10600",
          700: "#B80500",
          brand:  "#E10600",
          dark:   "#B80500",
          deep:   "#991b1b",
          accent: "#FF4A3D",
          light:  "#fee2e2",
          soft:   "#fecaca",
        },
        // ─── Premium gold / yellow (as in reference) ───
        amber: {
          brand:   "#f59e0b",
          vibrant: "#d97706",
          glow:    "#fbbf24",
          dark:    "#92400e",
          light:   "#fef3c7",
        },
        // ─── WhatsApp green ───
        whatsapp: {
          DEFAULT: "#25D366",
          ink:     "#052E13", // text / icon on WhatsApp green (white fails contrast)
          dark:    "#128C7E",
          hover:   "#20bd5a",
          light:   "#dcf8c6",
        },
        // ─── Neutral grays for typography ───
        gray: {
          50:  "#f9fafb",
          100: "#f3f4f6",
          200: "#e5e7eb",
          300: "#d1d5db",
          400: "#9ca3af",
          500: "#6b7280",
          600: "#4b5563",
          700: "#374151",
          800: "#1f2937",
          900: "#111827",
        },
        // ─── Kept for backward compat in shadow utils ───
        silver: {
          100: "#f8fafc",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
        },
      },
      fontFamily: {
        // set on <html> by next/font (src/app/fonts.ts)
        sans: ["var(--font-barlow)", "Roboto", '"Segoe UI"', "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-barlow-condensed)", '"Roboto Condensed"', '"Arial Narrow"', "system-ui", "sans-serif"],
      },
      maxWidth: { wrap: "1304px" },
      backgroundImage: {
        "hero-red":      "linear-gradient(135deg, #b91c1c 0%, #dc2626 50%, #ef4444 100%)",
        "hero-dark-red": "linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%)",
        "red-stripe":    "linear-gradient(90deg, #dc2626, #ef4444)",
        "gold-stripe":   "linear-gradient(90deg, #d97706, #f59e0b, #fbbf24)",
        "card-hover":    "linear-gradient(145deg, #fff5f5 0%, #ffffff 100%)",
      },
      boxShadow: {
        "sm-clean":     "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        "card":         "0 2px 12px rgba(0,0,0,0.07), 0 0 0 1px rgba(0,0,0,0.04)",
        "card-hover":   "0 8px 24px rgba(0,0,0,0.12), 0 0 0 1px rgba(220,38,38,0.15)",
        "red-glow":     "0 0 20px -4px rgba(220, 38, 38, 0.40)",
        "red-glow-sm":  "0 0 12px -2px rgba(220, 38, 38, 0.30)",
        "header":       "0 2px 12px rgba(0,0,0,0.09)",
        "whatsapp-glow":"0 0 20px -3px rgba(37, 211, 102, 0.40)",
      },
      animation: {
        "pulse-slow":   "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-gentle":"bounce 1.5s ease-in-out infinite",
        "slide-up":     "slideUp 0.3s ease-out",
        "fade-in":      "fadeIn 0.25s ease-out",
        "shimmer":      "shimmer 2s infinite linear",
      },
      keyframes: {
        slideUp: {
          "0%":   { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
