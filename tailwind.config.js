/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#344054",
        secondary: "#989898",
        accent: "#1CBF8E",
        surface: "#F9FAFB",
        border: "#E4E7EC",
      },
      fontFamily: {
        urbanist: ["Urbanist_400Regular"],
        "urbanist-semibold": ["Urbanist_600SemiBold"],
        "urbanist-bold": ["Urbanist_700Bold"],
      },
    },
  },
  plugins: [],
};
