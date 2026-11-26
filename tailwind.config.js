/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        'paper-soft': 'rgb(var(--color-paper-soft) / <alpha-value>)',
        'ink-soft': 'rgb(var(--color-ink-soft) / <alpha-value>)',
        // Feedback colors ONLY — green for correct place count, yellow for wrong place count
        'feedback-green': '#16A34A',
        'feedback-yellow': '#EAB308',
      },
      borderColor: {
        ink: 'rgb(var(--color-border) / <alpha-value>)',
        'ink-soft': 'rgb(var(--color-border-soft) / <alpha-value>)',
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        'hard-4': '4px 4px 0 var(--color-shadow)',
        'hard-3': '3px 3px 0 var(--color-shadow)',
        'hard-2': '2px 2px 0 var(--color-shadow)',
      },
      borderWidth: {
        '2': '2px',
        '3': '3px',
      },
      borderRadius: {
        card: '20px',
        input: '14px',
        cell: '12px',
      },
    },
  },
  plugins: [],
};
