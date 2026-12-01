import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        night: 'hsl(var(--night))',
        surface: 'hsl(var(--surface))',
        edge: 'hsl(var(--border))',
        'muted-ink': 'hsl(var(--muted-ink))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--surface))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        brand: {
          DEFAULT: 'var(--portfolio-brand, #2C4D9D)',
          50: '#EEF2FA',
          100: '#D9E1F2',
          200: '#B3C2E4',
          300: '#8CA2D3',
          400: '#5B7ABF',
          500: 'var(--portfolio-brand, #2C4D9D)',
          600: '#24407F',
          700: '#1C3263',
          800: '#142347',
          900: '#0D1730',
        },
        ember: {
          DEFAULT: 'var(--portfolio-accent, #ED6D21)',
          50: '#FEF3EC',
          100: '#FCE2CE',
          200: '#F9C4A0',
          300: '#F5A06C',
          400: '#F28840',
          500: 'var(--portfolio-accent, #ED6D21)',
          600: '#D5590F',
          700: '#B0470B',
          800: '#8A3809',
          900: '#5F2706',
        },
      },
      fontFamily: {
        heading: ['var(--portfolio-heading-font, var(--font-poppins))', 'sans-serif'],
        body: ['var(--portfolio-body-font, var(--font-inter))', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'grid-pattern':
          'linear-gradient(to right, rgb(var(--grid-line) / 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgb(var(--grid-line) / 0.08) 1px, transparent 1px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'pulse-soft': 'pulse-soft 3.2s ease-in-out infinite',
        'float-slow': 'float-slow 7s ease-in-out infinite',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
export default config;
