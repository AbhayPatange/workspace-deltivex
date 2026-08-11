/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#060607",
          raised: "#0b0b0d",
        },
        surface: {
          DEFAULT: "#111113",
          2: "#18181b",
        },
        border: {
          DEFAULT: "#232327",
          strong: "#323238",
        },
        ink: {
          DEFAULT: "#f4f4f2",
          soft: "#9a9aa0",
          faint: "#5c5c62",
        },
        pink: {
          DEFAULT: "#ef3d6e",
          soft: "#ff85a8",
          dim: "#5c1a30",
          deep: "#2b0e18",
        },
        success: "#3ddc84",
        warning: "#f5b942",
        danger: "#ef4d4d",
      },
      fontFamily: {
        display: ["'Anton'", "sans-serif"],
        sans: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      backgroundImage: {
        "pink-gradient": "linear-gradient(135deg, #ef3d6e 0%, #b5245a 100%)",
      },
    },
  },
  plugins: [],
};
