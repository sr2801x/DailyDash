module.exports = {
  // Enable class-based dark mode so we can toggle by adding/removing the `dark` class on <html>
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Override the default 'blue' palette to use a bright orange brand color
        blue: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#ff6a00',
          600: '#ff6a00',
          700: '#e65500',
          800: '#b94300',
          900: '#7a2b00',
        },
        // Add a dark grey brand color
        dark: {
          DEFAULT: '#111827',
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1f2937',
          900: '#0b1220',
        },
      },
    },
  },
  plugins: [],
}
