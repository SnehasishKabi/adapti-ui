/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0b0f19',
        card: '#111827',
        accent: '#7c3aed',
      },
      boxShadow: {
        soft: '0 10px 25px -10px rgba(0,0,0,0.5)'
      },
    },
  },
  plugins: [],
};
