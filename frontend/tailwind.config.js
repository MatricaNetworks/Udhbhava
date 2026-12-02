/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          plum: '#6D28D9',
          violet: '#7C3AED',
          light: '#8B5CF6',
          coral: '#F05A5B',
          gold: '#D9A441',
          rose: '#E8A0A8',
        },
        light: {
          background: '#FFFFFF',
          surface: '#FAFAF8',
          surfaceSecondary: '#F7F5F2',
          border: '#E4E2DE',
          heading: '#17151A',
          text: '#57545C',
          muted: '#85818A',
        },
        dark: {
          background: '#0D0B10',
          surface: '#141118',
          surfaceSecondary: '#1A1620',
          surfaceHover: '#211B28',
          border: '#302936',
          heading: '#FAF8FC',
          text: '#C8C2CE',
          muted: '#96909C',
          primary: '#8B5CF6',
          primaryHover: '#A78BFA',
          coral: '#FF6B70',
          gold: '#E5B85C',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        display: ['"DM Sans"', 'sans-serif'],
      },
      borderRadius: {
        'button': '10px',
        'input': '10px',
        'card': '16px',
        'feature': '20px',
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(0, 0, 0, 0.04)',
        'elevated': '0 12px 32px -8px rgba(0, 0, 0, 0.08)',
        'elevated-dark': '0 12px 32px -8px rgba(0, 0, 0, 0.45)',
        'glow-primary': '0 0 24px -4px rgba(124, 58, 237, 0.35)',
      }
    },
  },
  plugins: [],
}
