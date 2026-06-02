/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'cozy-forest': '#1a4a36',
        'cozy-forest-dark': '#123326',
        'cozy-forest-light': '#245a42',
        'cozy-cream': '#f7f3eb',
        'cozy-cream-dark': '#ebe4d6',
        'cozy-terracotta': '#c9684a',
        'cozy-terracotta-dark': '#a85238',
        'cozy-moss': '#2d4a3e',
        'cozy-moss-light': '#4a7a62',
        'cozy-sage': '#9cb89a',
        'cozy-sage-light': '#b8d4b6',
        'cozy-gold': '#c5a059',
        'cozy-gold-light': '#dfc98a',
        'cozy-blush': '#f5ebe6',
        'cozy-parchment': '#f0ebe3',
        'cozy-honey': '#f8f3e8',
        'cozy-ink': '#2a342e',
        'cozy-ink-muted': '#5c6b62',
        'cozy-ink-soft': '#7a8a80',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'cozy-card': '0 8px 32px rgba(18, 51, 38, 0.35), 0 2px 8px rgba(0, 0, 0, 0.12)',
        'cozy-card-lg': '0 16px 48px rgba(18, 51, 38, 0.4), 0 4px 12px rgba(0, 0, 0, 0.15)',
      },
      animation: {
        glow: 'glow 2.5s ease-in-out infinite alternate',
        'fade-in': 'fadeIn 0.4s ease-out',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 16px rgba(156, 184, 154, 0.35)' },
          '100%': { boxShadow: '0 0 28px rgba(156, 184, 154, 0.55)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
