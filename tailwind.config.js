/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#123B46",
          dark: "#0C2A32",
        },
        secondary: {
          DEFAULT: "#0D9488",
          dark: "#0B7C72",
          light: "#E0F2F0",
        },
        accent: {
          DEFAULT: "#F59E0B",
          dark: "#D97706",
        },
        surface: "#F3F7F7",
      },
      fontFamily: {
        head: ["Poppins", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        card: "14px",
        btn: "10px",
      },
      boxShadow: {
        sm2: "0 1px 3px rgba(18, 59, 70, 0.08)",
        md2: "0 4px 12px rgba(18, 59, 70, 0.10)",
        lg2: "0 12px 28px rgba(18, 59, 70, 0.14)",
      },
    },
  },
  plugins: [],
};
