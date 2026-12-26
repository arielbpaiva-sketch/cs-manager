/** @type {import('tailwindcss').Config} */
const c = (name) => `hsl(var(--${name}) / <alpha-value>)`

module.exports = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    // Escala tipográfica fechada: 12, 14, 16, 18, 22, 28, 36, 48, 64, 88 e 120. Nada abaixo de 12px.
    fontSize: {
      xs: ["12px", "16px"],
      sm: ["14px", "20px"],
      base: ["16px", "24px"],
      lg: ["18px", "24px"],
      xl: ["22px", "28px"],
      "2xl": ["28px", "32px"],
      "3xl": ["36px", "38px"],
      "4xl": ["48px", "48px"],
      "5xl": ["64px", "60px"],
      "6xl": ["88px", "76px"],
      "7xl": ["120px", "100px"],
    },
    borderRadius: {
      none: "0",
      sm: "3px",
      DEFAULT: "4px",
      md: "4px",
      lg: "var(--radius)",
      xl: "10px",
      full: "9999px",
    },
    extend: {
      colors: {
        border: c("border"), input: c("input"), ring: c("ring"),
        background: c("background"), foreground: c("foreground"), raised: c("raised"),
        primary: { DEFAULT: c("primary"), foreground: c("primary-foreground") },
        secondary: { DEFAULT: c("secondary"), foreground: c("secondary-foreground") },
        destructive: { DEFAULT: c("destructive"), foreground: c("destructive-foreground") },
        muted: { DEFAULT: c("muted"), foreground: c("muted-foreground") },
        accent: { DEFAULT: c("accent"), foreground: c("accent-foreground") },
        popover: { DEFAULT: c("popover"), foreground: c("popover-foreground") },
        card: { DEFAULT: c("card"), foreground: c("card-foreground") },
        team: c("team"), rival: c("rival"), ink: c("ink"), shade: c("shade"),
        plate: { DEFAULT: c("plate"), dark: c("plate-dark") },
        grn: c("grn"), red2: c("red"), blu: c("blu"), pur: c("pur"), gold: c("gold"),
        ct: c("ct"), tr: c("tr"), "status-ink": c("status-ink"),
        rate: { 1: c("rate-1"), 2: c("rate-2"), 3: c("rate-3"), 4: c("rate-4") },
      },
      boxShadow: { lift: "var(--lift)" },
      transitionTimingFunction: { DEFAULT: "var(--ease)" },
      transitionDuration: { DEFAULT: "var(--t-fast)", base: "var(--t-base)", slow: "var(--t-slow)" },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
      },
      animation: { "accordion-down": "accordion-down 0.2s ease-out", "accordion-up": "accordion-up 0.2s ease-out" },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
