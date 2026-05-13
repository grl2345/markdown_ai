import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0f172a',
          dark: '#e6e8ec',
        },
        paper: {
          DEFAULT: '#ffffff',
          dark: '#0b0d12',
        },
        surface: {
          DEFAULT: '#f7f8fa',
          dark: '#11141b',
        },
        line: {
          DEFAULT: '#e5e7eb',
          dark: '#1f2430',
        },
        accent: {
          DEFAULT: '#2563eb',
          dark: '#7aa8ff',
        },
      },
      fontFamily: {
        sans: [
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
