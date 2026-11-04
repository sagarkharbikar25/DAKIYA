import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        turmeric: '#FFBF0B',
        malt: {
          DEFAULT: '#292411',
          dark: '#1C190C',
          raised: '#342E16',
          hover: '#3D361B',
        },
        ghost: '#F7F7FF',
        muted: '#B8B29A',
        imperial: '#FB3640',
        emerald: '#4ADE80',
        persian: {
          DEFAULT: '#27187E',
          light: '#C9C2FF',
        },
        warning: '#FF9F43',
        night: '#000F08',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderColor: {
        turmeric: 'rgba(255, 191, 11, 0.16)',
        'turmeric-strong': 'rgba(255, 191, 11, 0.35)',
      },
      boxShadow: {
        postal: '0 4px 20px -2px rgba(0, 15, 8, 0.5)',
      },
    },
  },
  plugins: [],
} satisfies Config;

