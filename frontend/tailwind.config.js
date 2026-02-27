/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          black: "#020617",     // Deepest background
          dark: "#0f172a",      // Panel background
          primary: "#06b6d4",   // Neon Cyan (Text/Icons)
          accent: "#ec4899",    // Neon Pink (Highlights)
          success: "#22c55e",   // Matrix Green
          danger: "#ef4444",    // Alert Red
          warning: "#eab308",   // Caution Yellow
        }
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', 'monospace'], // Hacker font
        sans: ['"Inter"', 'sans-serif'],
      },
      animation: {
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 3s linear infinite',
      }
    },
  },
  plugins: [],
}