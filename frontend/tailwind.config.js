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
          50:  '#f0f5fb',
          100: '#dce8f5',
          200: '#b9d1eb',
          300: '#8fb3da',
          400: '#6B8FC4',
          500: '#5478b0',
          600: '#4263a0',
          700: '#354f82',
          800: '#293e65',
          900: '#1e2e4a',
          950: '#111a2c',
        },
      },
    },
  },
  plugins: [],
}
