/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Cinzel"', '"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        devanagari: ['"Noto Serif Devanagari"', 'serif'],
        telugu: ['"Noto Serif Telugu"', 'serif'],
      },
      colors: {
        // HeritagePlay Royal Parchment & Sandstone Adventure Palette
        parchment: {
          light: '#FFFDF9',
          DEFAULT: '#FAF3E3',
          dark: '#F3E8CE',
          warm: '#EBDCB9',
        },
        sandstone: {
          50: '#FBF7EE',
          100: '#F4EBD7',
          200: '#E7D5B2',
          300: '#D9BC8C',
          400: '#CAA167',
          500: '#B98748',
          600: '#9B6D36',
          700: '#7B542A',
          800: '#5F3F21',
          900: '#462C17',
        },
        gold: {
          light: '#F5DC9A',
          DEFAULT: '#D99B26',
          antique: '#C28519',
          dark: '#8C5D08',
          glow: '#FFB800',
        },
        royal: {
          indigo: '#1B264F',
          navy: '#121A38',
          night: '#0B1124',
          accent: '#27408B',
          soft: '#2D3D70',
        },
        // Backward-compat aliases mapped to the new royal parchment system
        heritage: {
          ivory: '#FAF3E3',
          dark: '#1B264F',
          warm: '#243260',
          forest: '#1E3F20',
          clay: '#9B4522',
          gold: '#D99B26',
        },
        saffron: {
          50: '#FFFDF5',
          100: '#FEF9E6',
          200: '#FDF0C3',
          300: '#FAE194',
          400: '#F5CC65',
          500: '#D99B26',
          600: '#B87B15',
          700: '#945E0B',
          800: '#754707',
          900: '#543104',
        },
        indigo: {
          50: '#F0F3FA',
          100: '#E0E7F5',
          200: '#C2CEEA',
          300: '#95AADB',
          400: '#6480CA',
          500: '#3D5CB2',
          600: '#2A4697',
          700: '#20367B',
          800: '#1B264F',
          900: '#121A38',
        },
        rarity: {
          common: '#71717A',
          rare: '#2563EB',
          epic: '#7C3AED',
          legendary: '#D99B26',
        },
      },
      backgroundImage: {
        'mandala-subtle': "radial-gradient(circle at center, rgba(217, 155, 38, 0.08) 0%, rgba(27, 38, 79, 0.03) 70%, transparent 100%)",
        'parchment-pattern': "url(\"data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23D99B26' fill-opacity='0.035' fill-rule='evenodd'%3E%3Cpath d='M40 0l40 40-40 40L0 40zM40 10L10 40l30 30 30-30z'/%3E%3C/g%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'parchment': '0 4px 20px -2px rgba(27, 38, 79, 0.08), 0 2px 6px -1px rgba(217, 155, 38, 0.12)',
        'royal-gold': '0 0 0 1px rgba(217, 155, 38, 0.4), 0 8px 30px rgba(27, 38, 79, 0.12)',
        'elevated': '0 12px 36px -4px rgba(27, 38, 79, 0.14), 0 4px 12px rgba(217, 155, 38, 0.1)',
        'gold-glow': '0 0 25px rgba(217, 155, 38, 0.35)',
      },
      animation: {
        'pulse-subtle': 'pulseSubtle 2.5s ease-in-out infinite',
        'float-slow': 'floatSlow 4s ease-in-out infinite',
      },
      keyframes: {
        pulseSubtle: {
          '0%, 100%': { opacity: '0.8', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
