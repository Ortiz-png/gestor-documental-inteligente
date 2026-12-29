/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // Modo Oscuro Ergonómico (Nordic Slate — sin negros puros agresivos)
        slatex: {
          bg: '#0F1419',
          surface: '#161D26',
          elevated: '#1E2733',
        },
        // Modo Claro Papel Cálido (Warm Alabaster — anti-fatiga visual)
        paper: {
          bg: '#F6F5F0',
          surface: '#FCFBF8',
          elevated: '#EEECE5',
          border: '#E5E2D9',
        },
        accent: {
          teal: '#0F766E',
          'teal-soft': '#2DD4BF',
          indigo: '#4338CA',
          'indigo-hover': '#3730A3',
        },
      },
    },
  },
  plugins: [],
};
