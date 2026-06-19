/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Foreground text scale (mirrors the CSS vars in index.css)
        text: {
          DEFAULT: '#eef1fb',
          dim: '#a7adca',
          faint: '#6b7196',
        },
        // Core surface palette (deep space / aurora)
        ink: {
          900: '#070912',
          800: '#0b0e1c',
          700: '#11152b',
          600: '#171c38',
          500: '#1f2547',
        },
        // Brand accents
        violet: {
          DEFAULT: '#8b5cf6',
          soft: '#a78bfa',
          deep: '#6d28d9',
        },
        cyan: {
          DEFAULT: '#22d3ee',
          soft: '#67e8f9',
        },
        emerald: {
          DEFAULT: '#34d399',
          soft: '#6ee7b7',
        },
        gold: {
          DEFAULT: '#fbbf24',
          soft: '#fcd34d',
          deep: '#f59e0b',
        },
        rose: {
          DEFAULT: '#fb7185',
          soft: '#fda4af',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(139,92,246,0.25), 0 8px 40px -8px rgba(139,92,246,0.45)',
        'glow-cyan': '0 0 0 1px rgba(34,211,238,0.25), 0 8px 40px -8px rgba(34,211,238,0.45)',
        'glow-gold': '0 0 0 1px rgba(251,191,36,0.3), 0 8px 40px -8px rgba(251,191,36,0.45)',
        card: '0 20px 60px -20px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)',
        'card-hover': '0 30px 80px -24px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12)',
      },
      backgroundImage: {
        'grid-faint':
          'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
      },
      keyframes: {
        'pulse-ring': {
          '0%': { transform: 'scale(0.92)', opacity: '0.7' },
          '70%': { transform: 'scale(1.25)', opacity: '0' },
          '100%': { transform: 'scale(1.25)', opacity: '0' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
        'aurora-1': {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(6%, -8%) scale(1.1)' },
          '66%': { transform: 'translate(-6%, 6%) scale(0.95)' },
        },
        'aurora-2': {
          '0%, 100%': { transform: 'translate(0,0) scale(1)' },
          '33%': { transform: 'translate(-8%, 6%) scale(1.05)' },
          '66%': { transform: 'translate(7%, -5%) scale(1.08)' },
        },
      },
      animation: {
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.4,0,0.2,1) infinite',
        shimmer: 'shimmer 2.5s infinite',
        float: 'float 5s ease-in-out infinite',
        'gradient-pan': 'gradient-pan 6s ease infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
        'aurora-1': 'aurora-1 22s ease-in-out infinite',
        'aurora-2': 'aurora-2 26s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
