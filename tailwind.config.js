/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        ink: {
          deep: '#07080d',
          bg: '#0b0d14',
          card: '#11141c',
          raised: '#1a1e28',
          primary: '#eef0f5',
          secondary: '#a3a9b8',
          muted: '#7a8296',
        },
        accent: {
          DEFAULT: '#f97316',
          soft: 'rgba(249, 115, 22, 0.14)',
        },
        semantic: {
          positive: '#4cc38a',
          negative: '#e5484d',
        },
      },
      transitionTimingFunction: {
        unslop: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
