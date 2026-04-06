import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sora: ['Sora', 'sans-serif'],
      },
      colors: {
        gold: {
          DEFAULT: '#FFB800',
          light: '#FFD166',
          dark: '#CC9200',
          glow: 'rgba(255, 184, 0, 0.15)',
        },
        dark: {
          bg: '#050508',
          card: 'rgba(255, 255, 255, 0.04)',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-gold': 'rgba(255, 184, 0, 0.25)',
        },
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #FFB800 0%, #FF8C00 100%)',
        'dark-gradient': 'linear-gradient(135deg, #050508 0%, #0a0810 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(255,184,0,0.05) 0%, rgba(255,255,255,0.02) 100%)',
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        'slide-up': 'slide-up 0.6s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
        'spin-slow': 'spin 3s linear infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(255,184,0,0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(255,184,0,0.5)' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        gold: '0 0 30px rgba(255,184,0,0.25)',
        'gold-lg': '0 0 60px rgba(255,184,0,0.35)',
        glass: '0 8px 32px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
};

export default config;
