/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#080C14',
          900: '#0B101B',
          850: '#101624',
          800: '#141B2D',
          700: '#1E273B',
        },
        amberbrand: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        emeraldbrand: {
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        'obsidian': '0 10px 30px -10px rgba(0, 0, 0, 0.7)',
        'amber-glow': '0 0 24px -6px rgba(245, 158, 11, 0.35)',
        'emerald-glow': '0 0 24px -6px rgba(16, 185, 129, 0.3)',
      }
    },
  },
  plugins: [],
}
