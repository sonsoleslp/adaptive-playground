/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Mastery bands used by the skill heatmap (BKT probability -> color)
        mastery: {
          low: '#ef4444', // < 0.5
          mid: '#f59e0b', // 0.5 - 0.8
          high: '#22c55e', // > 0.8
        },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
}
