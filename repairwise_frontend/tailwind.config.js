/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#F2F7F3",
          100: "#E2EFE6",
          200: "#C5DECD",
          300: "#9BC4AA",
          400: "#67A07F",
          500: "#40805E",
          600: "#2D6548",
          700: "#23503A",
          800: "#1A3F2E",
          900: "#123326",
          950: "#0A2118",
        },
        lime: {
          50: "#F7FCE8",
          100: "#EDF8CC",
          200: "#DDF29F",
          300: "#D0EC7A",
          400: "#BFE257",
          500: "#A6CC3C",
        },
        cream: {
          50: "#FBFAF7",
          100: "#F5F4EF",
          200: "#ECEAE2",
          300: "#DFDDD2",
        },
        ink: {
          DEFAULT: "#17211C",
          soft: "#34423B",
          muted: "#66736C",
          faint: "#8D9892",
        },
        line: "#E4E7E0",
      },
      fontFamily: {
        sans: ['"Inter Variable"', "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ['"Manrope Variable"', "Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 35, 26, 0.04), 0 10px 30px -14px rgba(16, 35, 26, 0.12)",
        lift: "0 2px 4px rgba(16, 35, 26, 0.04), 0 22px 46px -18px rgba(16, 35, 26, 0.22)",
        soft: "0 8px 24px -12px rgba(16, 35, 26, 0.18)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        scan: {
          "0%, 100%": { top: "12%" },
          "50%": { top: "82%" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0) rotate(-1deg)" },
          "50%": { transform: "translateY(-10px) rotate(1deg)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "80%, 100%": { transform: "scale(1.8)", opacity: "0" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.4s ease both",
        scan: "scan 3.6s ease-in-out infinite",
        float: "float 5s ease-in-out infinite",
        "float-slow": "float-slow 7s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.22, 1, 0.36, 1) infinite",
      },
    },
  },
  plugins: [],
};
