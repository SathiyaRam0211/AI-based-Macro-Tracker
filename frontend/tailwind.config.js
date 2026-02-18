/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ring: {
          calories: "#FF6B35",
          protein: "#4ECDC4",
          carbs: "#45B7D1",
          fat: "#96CEB4",
        },
        surface: {
          DEFAULT: "#0F0F12",
          elevated: "#18181C",
          overlay: "#1F1F24",
        },
        accent: {
          primary: "#6366F1",
          secondary: "#8B5CF6",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Cal Sans", "Inter", "sans-serif"],
      },
      animation: {
        "ring-fill": "ring-fill 1s ease-out forwards",
      },
      keyframes: {
        "ring-fill": {
          "0%": { strokeDashoffset: "var(--circumference)" },
          "100%": { strokeDashoffset: "var(--offset)" },
        },
      },
    },
  },
  plugins: [],
};
