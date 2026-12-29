/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        instrument: 'var(--bg-instrument)',
        'header-strip': 'var(--bg-header-strip)',
        'grid-schematic': 'var(--grid-schematic)',
        'border-subtle': 'var(--border-subtle)',
        'border-strong': 'var(--border-strong)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        pv: 'var(--color-pv)',
        bess: 'var(--color-bess)',
        grid: 'var(--color-grid)',
        curtailment: 'var(--color-curtailment)',
        critical: 'var(--color-critical)',
        warning: 'var(--color-warning)',
        info: 'var(--color-info)',
        ok: 'var(--color-ok)',
      },
      fontFamily: {
        sans: ["'Space Grotesk'", 'system-ui', 'sans-serif'],
        mono: ["'IBM Plex Mono'", 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '2px',
        sm: '2px',
        md: '2px',
      },
    },
  },
  plugins: [],
};
