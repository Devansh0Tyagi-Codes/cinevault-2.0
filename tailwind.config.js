/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        cv: {
          canvas: 'rgb(var(--cv-canvas) / <alpha-value>)',
          'canvas-alt': 'rgb(var(--cv-canvas-alt) / <alpha-value>)',
          surface: 'rgb(var(--cv-surface) / <alpha-value>)',
          'surface-hover': 'rgb(var(--cv-surface-hover) / <alpha-value>)',
          card: 'rgb(var(--cv-card) / <alpha-value>)',
          'card-elevated': 'rgb(var(--cv-card-elevated) / <alpha-value>)',
          border: 'rgb(var(--cv-border) / <alpha-value>)',
          'border-strong': 'rgb(var(--cv-border-strong) / <alpha-value>)',
          text: 'rgb(var(--cv-text) / <alpha-value>)',
          'text-secondary': 'rgb(var(--cv-text-secondary) / <alpha-value>)',
          'text-muted': 'rgb(var(--cv-text-muted) / <alpha-value>)',
          accent: 'rgb(var(--cv-accent) / <alpha-value>)',
          'accent-hover': 'rgb(var(--cv-accent-hover) / <alpha-value>)',
          'accent-ink': 'rgb(var(--cv-accent-ink) / <alpha-value>)',
          'btn-primary': 'rgb(var(--cv-btn-primary) / <alpha-value>)',
          'btn-primary-hover': 'rgb(var(--cv-btn-primary-hover) / <alpha-value>)',
          'btn-primary-text': 'rgb(var(--cv-btn-primary-text) / <alpha-value>)',
          heart: 'rgb(var(--cv-heart) / <alpha-value>)',
          success: 'rgb(var(--cv-success) / <alpha-value>)',
          'success-text': 'rgb(var(--cv-success-text) / <alpha-value>)',
          warning: 'rgb(var(--cv-warning) / <alpha-value>)',
          danger: 'rgb(var(--cv-danger) / <alpha-value>)',
          'danger-text': 'rgb(var(--cv-danger-text) / <alpha-value>)',
          overlay: 'rgb(var(--cv-overlay) / <alpha-value>)',
          'hero-bg': 'rgb(var(--cv-hero-bg) / <alpha-value>)',
          'hero-text': 'rgb(var(--cv-hero-text) / <alpha-value>)',
          'hero-muted': 'rgb(var(--cv-hero-muted) / <alpha-value>)',
        },
        rating: {
          positive: '#10B981',
          mixed: '#F59E0B',
          negative: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        editorial: ['Newsreader', 'Georgia', 'serif'],
        display: ['DM Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'cv-subtle': '0 10px 30px -12px rgba(0, 0, 0, 0.25)',
        'cv-card': '0 16px 36px -14px rgba(0, 0, 0, 0.32)',
        'cv-elevated': '0 24px 60px -16px rgba(0, 0, 0, 0.45)',
      },
      maxWidth: {
        '8xl': '1400px',
      },
      letterSpacing: {
        editorial: '0.02em',
        widest: '0.18em',
      },
    },
  },
  plugins: [],
};
