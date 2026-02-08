/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
        },
        vault: {
          50: '#f8f6f3',
          100: '#ede8e0',
          200: '#ddd4c6',
          300: '#c7b9a3',
          400: '#b09c80',
          500: '#9f8868',
          600: '#92785b',
          700: '#7a634d',
          800: '#645143',
          900: '#524339',
          950: '#2c231d',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
