/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#181818",
        canvasDeep: "#0f0f0f",
        canvasElevated: "#303030",
        surfaceSoft: "#242424",
        primary: "#da291c",
        primaryActive: "#b01e0a",
        primaryDark: "#7f1710",
        ink: "#ffffff",
        body: "#c9c9c9",
        muted: "#969696",
        mutedDeep: "#666666",
        hairline: "#3a3a3a",
        success: "#03904a",
        warning: "#f13a2c",
        info: "#4c98b9",
      },
      borderRadius: {
        xs: "2px",
        sm: "4px",
        md: "6px",
        lg: "8px",
      },
    },
  },
  plugins: [],
};

module.exports = config;
