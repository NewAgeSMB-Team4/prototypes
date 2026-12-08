/* ==========================================================================
   DRIVEWAVE Design Tokens — Tailwind CDN configuration
   Loaded on every page directly after https://cdn.tailwindcss.com

   Palette is deliberately restrained: warm paper, deep ink, one road-sign
   blue, one signal orange for actions and a road-line yellow used sparingly.
   Token NAMES are kept from v1 so existing markup keeps working; only the
   values changed.
   ========================================================================== */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        // road-sign blue (links, secondary accents)
        electric: {
          50: '#EEF3FB', 100: '#DCE6F6', 200: '#B7CBEC', 300: '#8AA9DD', 400: '#5A84C9',
          DEFAULT: '#1E4FA3', 500: '#1E4FA3', 600: '#1A4490', 700: '#153773', 800: '#102A57'
        },
        // signal orange (primary actions) — white text passes AA
        tangerine: {
          50: '#FDF1EA', 100: '#FBE0D2', 200: '#F6BFA3', 300: '#F09A71',
          DEFAULT: '#D94A12', 500: '#D94A12', 600: '#BF3E0C', 700: '#9C320A'
        },
        // road-line yellow (small highlights only)
        sunny: {
          50: '#FEF8E6', 100: '#FDEFC2', 200: '#FADF85',
          DEFAULT: '#F2B705', 500: '#F2B705', 600: '#D9A404', 700: '#8A6800'
        },
        // muted green
        mint: {
          50: '#F2F8F4', 100: '#E3EFE7', 200: '#CDE2D4',
          DEFAULT: '#D4E6DA', 500: '#D4E6DA', 600: '#5E9C79', 700: '#2E6B4A', 800: '#22513A'
        },
        // ink (text + dark surfaces)
        navy: {
          50: '#F2F3F6', 100: '#E4E7EE', 200: '#C9CED9', 300: '#A3AABB', 400: '#6B7489',
          500: '#4F586E', 600: '#3F4A63', 700: '#2A3550', 800: '#1B2539',
          DEFAULT: '#111A2E', 900: '#111A2E', 950: '#0B1220'
        },
        cloud: '#F6F4EF',
        // warm stone (replaces lavender)
        lavender: {
          DEFAULT: '#ECE8E1', 100: '#F5F2EC', 200: '#DED8CD', 300: '#C9C0B1', 600: '#6B6255', 700: '#4E473D'
        }
      },
      fontFamily: {
        display: ['Archivo', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Public Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // "mono" labels now use the body face so small caps stay readable
        mono: ['"Public Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      fontSize: {
        'mega':    ['clamp(2.5rem, 5.4vw, 5rem)', { lineHeight: '1.02', letterSpacing: '-0.03em' }],
        'display': ['clamp(2rem, 3.6vw, 3.25rem)', { lineHeight: '1.1', letterSpacing: '-0.022em' }],
        'title':   ['clamp(1.5rem, 2.4vw, 2.1rem)', { lineHeight: '1.15', letterSpacing: '-0.015em' }],
        'eyebrow': ['0.8rem', { lineHeight: '1.2', letterSpacing: '0.08em' }]
      },
      borderRadius: {
        'xl': '0.625rem',
        '2xl': '0.75rem',
        '3xl': '0.875rem',
        '4xl': '1rem',
        '5xl': '1.25rem'
      },
      boxShadow: {
        soft: '0 2px 10px -4px rgba(17,26,46,.12)',
        lift: '0 18px 40px -20px rgba(17,26,46,.28)',
        card: '0 1px 2px rgba(17,26,46,.05), 0 6px 18px -10px rgba(17,26,46,.14)',
        'glow-blue': '0 2px 10px -4px rgba(17,26,46,.12)',
        'glow-orange': '0 2px 10px -4px rgba(17,26,46,.12)'
      },
      maxWidth: { site: '80rem' },
      transitionTimingFunction: { spring: 'cubic-bezier(.16,1,.3,1)' }
    }
  }
};
