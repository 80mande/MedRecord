/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 950: '#0b1d3a', 900: '#102a56', 800: '#183b70' },
        brand: { 50: '#eff6ff', 100: '#dbeafe', 500: '#3478e5', 600: '#2563eb' }
      },
      boxShadow: {
        soft: '0 18px 55px rgba(15, 39, 78, 0.10)'
      }
    }
  },
  plugins: [],
}
