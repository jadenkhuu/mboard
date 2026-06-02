import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#fef9f3',
        paperDeep: '#fef3eb',
        ink: '#2a2118',
        inkMuted: '#998878',
        inkLabel: '#5a4a38',
        border: '#f0e3d0',
        accentFrom: '#ffb88c',
        accentTo: '#ff8a5b',
        ghostBorder: '#d4b896',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 6px 20px rgba(140, 90, 50, 0.08)',
      },
    },
  },
  plugins: [],
} satisfies Config;
