const plugin = require("tailwindcss/plugin");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    // lib/ renders markup too (light-markdown): its classes must be generated.
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Theme colours come from the shop's template (CSS variables set on <html>, see
        // lib/templates.js themeVars). Names are from the first template, the shoebox:
        // concrete floor, white label stock, black print, box orange.
        concrete: "rgb(var(--c-canvas) / <alpha-value>)",
        paper: "rgb(var(--c-paper) / <alpha-value>)",
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        graphite: "rgb(var(--c-muted) / <alpha-value>)",
        rule: "rgb(var(--c-rule) / <alpha-value>)",
        box: "rgb(var(--c-accent) / <alpha-value>)",
        // Text and icons on a box (accent) fill: black on orange, white on cobalt.
        "on-box": "rgb(var(--c-on-accent) / <alpha-value>)",
        mpesa: "#00843F",
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "system-ui", "sans-serif"],
        // The template's display face (Archivo, or Bricolage Grotesque for clothing).
        display: ["var(--font-display, var(--font-archivo))", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Modular scale (1.25) for body/UI; display sizes fluid.
        "display-xl": ["clamp(3rem, 9vw, 8.5rem)", { lineHeight: "0.9", letterSpacing: "-0.03em" }],
        "display-lg": ["clamp(2.25rem, 5.5vw, 4.75rem)", { lineHeight: "0.95", letterSpacing: "-0.025em" }],
        "display-md": ["clamp(1.75rem, 3.2vw, 2.75rem)", { lineHeight: "1", letterSpacing: "-0.02em" }],
      },
      maxWidth: {
        page: "90rem",
      },
      keyframes: {
        "drawer-in": { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
      },
    },
  },
  plugins: [
    // Archivo's width axis is the type personality: wide for display, normal for reading.
    plugin(({ addUtilities }) => {
      addUtilities({
        ".width-condensed": { fontVariationSettings: '"wdth" 75' },
        ".width-normal": { fontVariationSettings: '"wdth" 100' },
        // Wide type is display type: it also takes the template's display face.
        ".width-wide": { fontVariationSettings: '"wdth" 112', fontFamily: "var(--font-display, var(--font-archivo)), system-ui, sans-serif" },
        ".width-extra": { fontVariationSettings: '"wdth" 125', fontFamily: "var(--font-display, var(--font-archivo)), system-ui, sans-serif" },
        ".tabular": { fontVariantNumeric: "tabular-nums" },
      });
    }),
  ],
}
