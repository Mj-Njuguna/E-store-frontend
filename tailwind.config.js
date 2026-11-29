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
        // Shoebox palette: concrete floor, white label stock, black print, box orange.
        concrete: "#E6E6E3",
        paper: "#FFFFFF",
        ink: "#000000",
        graphite: "#5C5C5A",
        rule: "#C9C9C5",
        box: "#FF4F00",
        mpesa: "#00843F",
      },
      fontFamily: {
        sans: ["var(--font-archivo)", "system-ui", "sans-serif"],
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
        ".width-wide": { fontVariationSettings: '"wdth" 112' },
        ".width-extra": { fontVariationSettings: '"wdth" 125' },
        ".tabular": { fontVariantNumeric: "tabular-nums" },
      });
    }),
  ],
}
