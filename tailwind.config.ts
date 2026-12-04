import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // ─── Color Palette ───────────────────────────────────────────────────
      colors: {
        // Background — sky, walls, deep environment
        'night-deep': '#0D0A1A',
        'night-mid': '#1A1430',
        'night-surface': '#241D42',
        'night-elevated': '#2E2654',

        // Surface — parchment, paper, candlelit surfaces
        'parchment-dark': '#C8A96E',
        'parchment-mid': '#E8D5A3',
        'parchment-light': '#F5EDD6',
        'parchment-pale': '#FBF7EE',

        // Accent — magic, warmth, realm identity
        'moon-purple': '#9B6DFF',
        'moon-purple-light': '#C4A8FF',
        'lantern-amber': '#F4A832',
        'lantern-amber-light': '#FFCF7A',
        'mist-blue': '#6BA3D6',
        'mist-blue-light': '#A8C8E8',
        'moss-green': '#4A7C59',
        'moss-green-light': '#7DB896',
        'copper-rust': '#C4622D',
        'ink-black': '#1C1424',
        'ghost-white': '#EEF0F8',

        // Realm identity primaries
        'realm-wilds': '#3D7A5E',
        'realm-athenaeum': '#4A3580',
        'realm-crypt': '#8B4513',
        'realm-conservatory': '#2D5A3D',
        'realm-atelier': '#7B3FA0',
        'realm-hearth': '#8B2252',
      },

      // ─── Typography ──────────────────────────────────────────────────────
      fontFamily: {
        display: [
          'Cinzel Decorative',
          "'Palatino Linotype'",
          "'Book Antiqua'",
          'Palatino',
          'serif',
        ],
        body: ['Lora', 'Georgia', "'Times New Roman'", 'Times', 'serif'],
        ui: ['Nunito', "'Segoe UI'", 'system-ui', '-apple-system', 'sans-serif'],
      },

      // ─── Font Sizes ──────────────────────────────────────────────────────
      fontSize: {
        'body-sm': ['14px', { lineHeight: '1.5' }],
        body: ['16px', { lineHeight: '1.6' }],
        heading: ['24px', { lineHeight: '1.3' }],
        display: ['32px', { lineHeight: '1.2' }],
        hero: ['48px', { lineHeight: '1.1' }],
      },

      // ─── Spacing Scale (8px base grid) ───────────────────────────────────
      spacing: {
        'space-1': '4px',
        'space-2': '8px',
        'space-3': '12px',
        'space-4': '16px',
        'space-5': '24px',
        'space-6': '32px',
        'space-7': '48px',
        'space-8': '64px',
        'touch-min': '44px',
        'touch-comfortable': '56px',
      },

      // ─── Z-Index Scale ───────────────────────────────────────────────────
      zIndex: {
        base: '0',
        raised: '10',
        overlay: '20',
        modal: '30',
        toast: '40',
        top: '50',
      },
    },
  },
  plugins: [],
}

export default config
