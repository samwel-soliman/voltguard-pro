/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#0b1117",
        panel: "#0f1824",
        accent: "#60a5ff",
        mint: "#2ad5a5",
        danger: "#f87171",
        amber: "#fbbf24",
      },
      boxShadow: {
        glow: "0 20px 60px rgba(0,0,0,0.35)",
        neon: "0 10px 35px rgba(96,165,255,0.35)",
      },
    },
  },
  plugins: [],
};
