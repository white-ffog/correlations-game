/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Syne', 'system-ui', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      colors: {
        surface: {
          0: '#0a0a0f',
          1: '#111118',
          2: '#18181f',
          3: '#1e1e28',
          4: '#25252f',
        },
        accent: {
          DEFAULT: '#7c6aff',
          dim: '#5a4be0',
          glow: 'rgba(124,106,255,0.18)',
        },
        ink: {
          DEFAULT: '#e8e6f0',
          muted: '#8a87a0',
          faint: '#3d3a52',
        },
        ok: '#3dd68c',
        fail: '#f0614e',
      },
      animation: {
        'slide-up': 'slideUp 0.22s cubic-bezier(0.16,1,0.3,1)',
        'pop-in': 'popIn 0.18s cubic-bezier(0.16,1,0.3,1)',
        'fade-in': 'fadeIn 0.18s ease',
      },
      keyframes: {
        slideUp: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        popIn: {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
