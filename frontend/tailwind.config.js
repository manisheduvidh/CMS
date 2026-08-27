/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#36a9f6',
          500: '#0c8de4',
          600: '#026fc1',
          700: '#03589c',
          800: '#074c80',
          900: '#0c3f6b',
          950: '#082847',
        },
        status: {
          hot: '#ef4444',
          uc: '#3b82f6',
          quote: '#8b5cf6',
          measurement: '#f59e0b',
          won: '#10b981',
          lost: '#6b7280',
          rnr: '#ea580c',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
