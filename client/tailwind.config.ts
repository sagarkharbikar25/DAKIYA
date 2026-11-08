import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        turmeric: {
          DEFAULT: '#F59E0B', // Radiant warm saffron gold
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
        malt: {
          DEFAULT: '#111319', // Sleek card / container surface
          dark: '#090A0E',    // Deep obsidian background canvas
          raised: '#171A23',  // Elevated surface (inputs, rows, pills)
          hover: '#202330',   // Hover state
          border: 'rgba(255, 255, 255, 0.08)',
        },
        ghost: '#F8FAFC',     // Crisp, high-contrast white text
        muted: '#94A3B8',     // Modern neutral slate
        subtle: '#64748B',    // Dimmer captions and hint text
        imperial: '#EF4444',  // Clean modern rose/red
        emerald: {
          DEFAULT: '#10B981',
          dark: '#064E3B',
          light: '#34D399',
        },
        persian: {
          DEFAULT: '#6366F1',
          light: '#C7D2FE',
        },
        warning: '#F59E0B',
        night: '#050608',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderColor: {
        turmeric: 'rgba(245, 158, 11, 0.25)',
        'turmeric-strong': 'rgba(245, 158, 11, 0.55)',
      },
      boxShadow: {
        postal: '0 8px 32px -4px rgba(0, 0, 0, 0.7)',
        glow: '0 0 25px -5px rgba(245, 158, 11, 0.25)',
        'glow-sm': '0 0 15px -3px rgba(245, 158, 11, 0.2)',
        card: '0 4px 20px -2px rgba(0, 0, 0, 0.5), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
      },
    },
  },
  plugins: [],
} satisfies Config;
