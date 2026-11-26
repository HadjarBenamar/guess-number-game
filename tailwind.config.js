/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: '#111111',
        paper: '#FFFFFF',
        'paper-soft': '#FAFAF7',
        'ink-soft': '#555555',
        // Feedback colors ONLY — green for correct place count, yellow for wrong place count
        'feedback-green': '#16A34A',
        'feedback-yellow': '#EAB308',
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
        'hard-4': '4px 4px 0 #111111',
        'hard-3': '3px 3px 0 #111111',
        'hard-2': '2px 2px 0 #111111',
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
