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
        pitch: { 950: '#0B0E14', 900: '#121722', 800: '#181F2E', 700: '#222C3D' },
        sky: { 300: '#7dd3fc', 400: '#38BDF8', 500: '#0ea5e9' },
      },
      boxShadow: {
        glow: '0 0 32px rgba(56,189,248,.14)',
      },
    },
  },
  plugins: [],
}
