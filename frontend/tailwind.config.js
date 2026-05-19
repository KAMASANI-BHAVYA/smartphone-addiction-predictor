/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        obsidian: {
          950: "#080B14",
          900: "#0D1120",
          800: "#121829",
          700: "#1A2236",
          600: "#212D45",
        },
        neon: {
          cyan:   "#00E5FF",
          violet: "#7C3AED",
          green:  "#00FF94",
          amber:  "#FFAA00",
          red:    "#FF4466",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
        "slide-up": "slideUp 0.5s ease forwards",
        "fade-in": "fadeIn 0.4s ease forwards",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        glow: {
          "from": { boxShadow: "0 0 10px rgba(0,229,255,0.3)" },
          "to":   { boxShadow: "0 0 25px rgba(0,229,255,0.7), 0 0 50px rgba(0,229,255,0.3)" },
        },
        slideUp: {
          "from": { opacity: 0, transform: "translateY(20px)" },
          "to":   { opacity: 1, transform: "translateY(0)" },
        },
        fadeIn: {
          "from": { opacity: 0 },
          "to":   { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
