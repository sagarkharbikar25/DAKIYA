import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Theme Tokens
        bg: '#1C190C', // Warm near-black, NO blue tint
        surface: {
          DEFAULT: '#292411', // Malt
          2: '#342E16',
          3: '#403819',
        },
        turmeric: {
          DEFAULT: '#FFBF0B', // Saffron Turmeric Action Yellow
          hover: '#E5AB0A',
          pressed: '#D99B00',
        },
        accent: {
          DEFAULT: '#FFBF0B',
          ink: '#292411',
        },
        // Backwards compatibility with previous classes
        malt: {
          DEFAULT: '#292411', // Malt
          dark: '#1C190C',    // Page warm near-black
          sidebar: '#16140A', // Slightly darker sidebar
          raised: '#342E16',  // Surface 2
          hover: '#403819',   // Surface 3
        },
        ghost: '#F7F7FF',       // High-contrast clean text
        muted: '#B8B29A',       // Text muted
        faint: '#7D7760',       // Text faint (section labels, hairline)
        danger: '#FB3640',      // Problems only
        imperial: '#FB3640',
        success: '#4ADE80',     // Green success only
        warning: '#FF9F43',     // Orange warning only
        info: {
          bg: '#27187E',        // Replied only
          text: '#C9C2FF',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderColor: {
        DEFAULT: 'rgba(255, 191, 11, 0.14)',
        postal: 'rgba(255, 191, 11, 0.14)',
        'postal-strong': 'rgba(255, 191, 11, 0.32)',
        turmeric: 'rgba(255, 191, 11, 0.25)',
        'turmeric-strong': 'rgba(255, 191, 11, 0.50)',
      },
      boxShadow: {
        postal: '0 2px 0 #D99B00',
        'postal-card': '0 4px 12px rgba(0, 0, 0, 0.45)',
        'btn-pressed': '0 2px 0 #D99B00',
      },
    },
  },
  plugins: [],
} satisfies Config;
