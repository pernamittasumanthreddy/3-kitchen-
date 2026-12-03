/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        linen: "#FAF8F4",
        sandstone: "#F2EDE4",
        parchment: "#EAE3D5",
        stoneborder: "#E2DACB",
        espresso: "#222420",
        obsidian: "#131613",
        charcoal: "#1B1F1B",
        oliveink: "#595D53",
        sage: {
          DEFAULT: "#4B6B53",
          light: "#6F9478",
          dark: "#3A5541",
          soft: "#EBF0EC",
        },
        terracotta: {
          DEFAULT: "#C25E40",
          dark: "#A4492E",
          soft: "#F9ECE8",
        },
        ochre: {
          DEFAULT: "#C48A3A",
          soft: "#FAF2E3",
        },
        rust: {
          DEFAULT: "#9E3329",
          soft: "#F7E8E7",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(34, 36, 32, 0.05), 0 8px 24px rgba(34, 36, 32, 0.05)",
        elevated: "0 12px 36px rgba(19, 22, 19, 0.14)",
      },
    },
  },
  plugins: [],
};
