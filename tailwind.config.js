/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        pitch: { 950: '#060911', 900: '#0B1220', 800: '#101A2B', 700: '#17243A' },
        sky: { 300: '#7dd3fc', 400: '#38BDF8', 500: '#0ea5e9' },
        amber: { 200: '#FCD38A', 300: '#F9B74C', 400: '#F59E0B', 500: '#D98200' },
      },
      boxShadow: {
        glow: '0 0 32px rgba(56,189,248,.14)',
      },
    },
  },
  plugins: [],
}
