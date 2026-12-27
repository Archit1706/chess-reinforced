import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Chess board colors
        'board-light': '#eef1fb',
        'board-dark': '#7d93d6',
        'board-highlight': '#829769',
        'board-selected': '#baca44',
        'board-hint': 'rgba(130, 151, 105, 0.5)',
        // Brand colors
        primary: {
          50: '#eef2ff',
          100: '#dfe6ff',
          200: '#c3cfff',
          300: '#9caefc',
          400: '#7389f5',
          500: '#4a63ea',
          // 600/700 lift in dark mode so links and fills both stay readable.
          600: 'rgb(var(--primary-600) / <alpha-value>)',
          700: 'rgb(var(--primary-700) / <alpha-value>)',
          800: '#1d2e8c',
          900: '#1b2a6e',
          950: '#111a47',
        },
        // Poster colours: the flood, the last-move highlight, the ink.
        flood: 'rgb(var(--flood) / <alpha-value>)',
        signal: '#ffc93c',
        ink: '#10163a',
        // UI colors
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        border: 'hsl(var(--border))',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      // Board squares don't have soft corners; neither does the UI.
      borderRadius: {
        md: '3px',
        lg: '4px',
        xl: '6px',
        '2xl': '8px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-subtle': 'bounce 1s ease-in-out infinite',
      },
      boxShadow: {
        'board': '0 8px 32px rgba(0, 0, 0, 0.3)',
        'piece': '0 2px 4px rgba(0, 0, 0, 0.2)',
      },
    },
  },
  plugins: [],
};

export default config;
