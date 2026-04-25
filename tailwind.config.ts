import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'ps-wood': 'var(--ps-bg-wood)',
        'ps-wood-deep': 'var(--ps-bg-wood-deep)',
        'ps-walnut': 'var(--ps-bg-walnut)',
        'ps-paper': 'var(--ps-paper)',
        'ps-paper-soft': 'var(--ps-paper-soft)',
        'ps-ink': 'var(--ps-ink)',
        'ps-ink-soft': 'var(--ps-ink-soft)',
        'ps-ink-mute': 'var(--ps-ink-mute)',
        'paint-gold': 'var(--paint-gold)',
        'paint-gold-soft': 'var(--paint-gold-soft)',
        'paint-gold-deep': 'var(--paint-gold-deep)',
        'paint-gold-faint': 'var(--paint-gold-faint)',
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Geist', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      spacing: {
        tap: '44px',
      },
    },
  },
  plugins: [],
};

export default config;
