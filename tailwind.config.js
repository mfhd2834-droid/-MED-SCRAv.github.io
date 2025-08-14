/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#dc2626', // red-600
          hover: '#b91c1c', // red-700
        },
        secondary: '#6b7280', // gray-500
      },
      spacing: {
        'section': '2rem',
        'container': '1rem',
      },
      borderRadius: {
        'container': '0.5rem',
      },
      fontFamily: {
        'arabic': ['Noto Sans Arabic', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
