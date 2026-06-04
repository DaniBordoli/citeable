/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0b0d12",
        bgsoft: "#12151c",
        card: "#161a23",
        bordr: "#232836",
        ink: "#e8ecf3",
        muted: "#9aa4b6",
        accent: "#6c8cff",
        accent2: "#3ddc97",
      },
    },
  },
  plugins: [],
};
