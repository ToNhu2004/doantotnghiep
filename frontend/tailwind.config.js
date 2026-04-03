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
          50: '#fff1f0',
          100: '#ffdddb',
          200: '#ffbfbb',
          300: '#ff9088',
          400: '#ff5b50',
          500: '#ff3023',
          600: '#ed1c14',
          700: '#c8120b',
          800: '#a5130e',
          900: '#881712',
          950: '#4b0604',
        },
      },
    },
  },
  plugins: [],
}
