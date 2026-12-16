/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // CineVault Hybrid Dark + Light Editorial Tokens
        cv: {
          'night-ink': '#171B18',
          'deep-moss': '#242C25',
          'forest-slate': '#333B32',
          'warm-paper': '#F3F1E9',
          'soft-white': '#FAF9F5',
          stone: '#E3E1D7',
          'muted-olive': '#78835C',
          'soft-sage': '#A5AE83',
          'deep-olive': '#555F43',
        },
        // Backward-compatible semantic tokens mapped cleanly to the Hybrid theme
        minimal: {
          canvas: '#242C25',
          'section-alt': '#171B18',
          surface: '#FAF9F5',
          'surface-secondary': '#333B32',
          'surface-dark': '#171B18',
          'surface-subtle': '#F3F1E9',
        },
        ink: {
          primary: '#FAF9F5',
          secondary: '#E3E1D7',
          muted: '#A5AE83',
          inactive: '#78835C',
          dark: '#171B18',
          'dark-secondary': '#333B32',
          'dark-muted': '#555F43',
        },
        border: {
          default: '#333B32',
          strong: '#555F43',
          divider: '#333B32',
          card: '#E3E1D7',
        },
        accent: {
          primary: '#78835C',
          hover: '#555F43',
          text: '#FAF9F5',
          success: '#555F43',
          warning: '#A58B60',
          error: '#B45353',
          wash: '#F3F1E9',
          gold: '#A5AE83',
          amber: '#A58B60',
          theatre: '#FAF9F5',
          ott: '#E3E1D7',
          warm: '#78835C',
        },
        rating: {
          gold: '#A58B60',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
        editorial: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
        serif: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
        display: ['DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      letterSpacing: {
        widest: '0.15em',
        tightest: '-0.02em',
      },
      maxWidth: {
        '7xl': '1380px',
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)',
        'card': '0 2px 8px rgba(0, 0, 0, 0.04), 0 1px 3px rgba(0, 0, 0, 0.02)',
        'card-hover': '0 8px 24px rgba(0, 0, 0, 0.08), 0 2px 6px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
};
