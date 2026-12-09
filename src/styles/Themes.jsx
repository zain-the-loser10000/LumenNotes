/**
 * @file Themes.jsx
 * @module styles/Themes
 * @description "Ember" palette: warm cream paper, coral accents and deep petrol,
 * with sun, mint and rose as companions. `tones` gives each screen its own
 * mix of these, so the app is not one color from top to bottom.
 */

const baseColors = {
  // Brand: coral on petrol
  primary: '#E24A33',
  primaryLight: '#FF7B5F',
  primaryDark: '#A92B1A',
  secondary: '#0F4C57',
  secondaryLight: '#CFE8E2',
  tertiary: '#0A343C',
  tertiaryDark: '#06242A',

  // Companions
  sun: '#F6B02A',
  mint: '#6FD3B5',
  rose: '#F0647A',
  cream: '#FFF6E8',

  // Backgrounds & Surfaces
  dark: '#06242A',
  background: '#FFF6E8',
  surface: '#FFFCF6',
  surfaceAlt: '#FBEBD3',
  border: '#EAD9BF',

  // Neutrals & Typography Ink
  white: '#FFFFFF',
  gray: '#4F6164',
  ink: '#11262B',
  textPrimary: '#11262B',
  textMuted: '#6B7B7D',

  // Semantic States
  success: '#2FA67C',
  warning: '#F6B02A',
  error: '#D93A3A',
  warningTint: 'rgba(246, 176, 42, 0.16)',
  warningBorder: 'rgba(246, 176, 42, 0.42)',
  errorTint: 'rgba(217, 58, 58, 0.10)',
  primaryTint: 'rgba(226, 74, 51, 0.12)',

  // Overlays & Shadows
  overlay: 'rgba(17, 38, 43, 0.45)',
  scrim: 'rgba(17, 38, 43, 0.35)',
  shadow: '#11262B',

  // Splash Gradient (deep petrol)
  splashTop: '#0F4C57',
  splashMid: '#0B3A43',
  splashBottom: '#072A31',

  // Drawer Gradient (deep petrol)
  drawerTop: '#115A67',
  drawerMid: '#0C424C',
  drawerBottom: '#08303A',

  // Navigation Accents
  navArchive: '#6FD3B5',
  navTrash: '#F0647A',

  // Note Accents
  noteAccents: [
    '#E24A33', // Coral
    '#F6B02A', // Sun
    '#3BBF97', // Mint
    '#0F4C57', // Petrol
    '#F0647A', // Rose
  ],

  // Borders & Text Opacities
  hairline: 'rgba(17, 38, 43, 0.08)',
  ring: 'rgba(226, 74, 51, 0.30)',
  textFaint: 'rgba(17, 38, 43, 0.40)',
  textSoft: 'rgba(17, 38, 43, 0.85)',
  creamMuted: 'rgba(255, 246, 232, 0.62)',
  creamFaint: 'rgba(255, 246, 232, 0.10)',
  whiteSoft: 'rgba(255, 255, 255, 0.22)',

  // Frosted Glass
  glassFill: 'rgba(255, 255, 255, 0.72)',
  glassBorder: 'rgba(255, 255, 255, 0.90)',
  glassSheen: 'rgba(255, 255, 255, 0.50)',
};

// Default Light Theme
export const lightColors = {
  ...baseColors,
};

// Compatibility export.
// The application currently uses one palette only.
export const darkColors = lightColors;

const shared = {
  typography: {
    black: 'Nunito-Black',
    bold: 'Nunito-Bold',
    light: 'Nunito-Light',
    medium: 'Nunito-Medium',
    regular: 'Nunito-Regular',
    semiBold: 'Nunito-SemiBold',

    fontSize: {
      micro: 10,
      caption: 12,
      label: 14,
      xs: 16,
      sm: 18,
      md: 22,
      lg: 26,
      title: 20,
      xl: 28,
      display: 34,
      xxl: 40,
    },

    lineHeight: {
      xs: 16,
      sm: 20,
      md: 24,
      lg: 28,
      xl: 32,
      xxl: 40,
    },
  },

  spacing: factor => factor * 8,

  gap: factor => factor * 8,

  borderRadius: {
    small: 4,
    medium: 8,
    regular: 12,
    large: 16,
    xlarge: 24,
    circle: 50,
  },

  elevation: {
    glass: {
      boxShadow: '0px 8px 24px rgba(17, 38, 43, 0.10)',
    },

    depth1: {
      shadowColor: '#11262B',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 2,
      elevation: 2,
    },

    depth2: {
      shadowColor: '#11262B',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.08,
      shadowRadius: 5,
      elevation: 4,
    },

    depth3: {
      shadowColor: '#11262B',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 10,
      elevation: 7,
    },
  },
};

// Application uses one palette.
export const colors = lightColors;

export const { typography, spacing, gap, borderRadius, elevation } = shared;

/**
 * Colors a screen paints itself with. `field` is the search bar and menu
 * button, `accent` the heading count, tabs and highlights, and `onAccent` what
 * is drawn on top of the accent.
 */
export const tones = {
  // Cream paper with a petrol search bar
  notes: {
    background: colors.cream,
    glows: [
      [colors.primaryLight, '40'],
      [colors.sun, '4D'],
      [colors.mint, '40'],
    ],
    ink: colors.ink,
    muted: colors.textMuted,
    accent: colors.primary,
    onAccent: colors.white,
    field: colors.secondary,
    fieldBorder: colors.secondary,
    fieldText: colors.cream,
    fieldMuted: colors.creamMuted,
    statusBar: 'dark-content',
  },

  // Deep petrol with mint, for things put away
  archived: {
    background: colors.tertiary,
    glows: [
      [colors.mint, '40'],
      [colors.secondary, 'CC'],
      [colors.sun, '26'],
    ],
    ink: colors.cream,
    muted: colors.creamMuted,
    accent: colors.mint,
    onAccent: colors.ink,
    field: colors.cream,
    fieldBorder: colors.cream,
    fieldText: colors.ink,
    fieldMuted: colors.textMuted,
    statusBar: 'light-content',
  },

  // Blush pink, for the trash
  deleted: {
    background: '#FFE1D9',
    glows: [
      [colors.rose, '4D'],
      [colors.primaryLight, '40'],
      [colors.sun, '33'],
    ],
    ink: colors.ink,
    muted: colors.gray,
    accent: colors.primary,
    onAccent: colors.white,
    field: colors.white,
    fieldBorder: colors.primaryLight,
    fieldText: colors.ink,
    fieldMuted: colors.textMuted,
    statusBar: 'dark-content',
  },

  // Fresh mint with petrol controls
  backup: {
    background: '#D3F1E5',
    glows: [
      [colors.mint, '66'],
      [colors.sun, '40'],
      [colors.secondaryLight, 'B3'],
    ],
    ink: colors.ink,
    muted: colors.gray,
    accent: colors.secondary,
    onAccent: colors.white,
    field: colors.white,
    fieldBorder: colors.secondary,
    fieldText: colors.ink,
    fieldMuted: colors.textMuted,
    statusBar: 'dark-content',
  },
};

export const theme = {
  ...shared,
  colors,
  tones,
  palettes: {
    light: lightColors,
    dark: darkColors,
  },
};

export default theme;
