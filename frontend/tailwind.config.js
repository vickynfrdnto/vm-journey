/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        fintech: {
          navy: {
            DEFAULT: "#0A1128",
            light: "#1C2541",
            deep: "#001F54",
          },
          gold: {
            DEFAULT: "#D4AF37",
            soft: "#F3E5AB",
            neon: "#FFD700",
          },
          emerald: {
            DEFAULT: "#10B981",
            glow: "#34D399",
          }
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}