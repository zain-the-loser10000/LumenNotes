/**
 * @file Themes.jsx
 * @module styles/Themes
 * @description Centralized theme: colors, palettes, typography, spacing, and elevations.
 */

// Palette derived from the app logo (src/assets/logo/logo.png)
const baseColors = {
  // Brand
  primary: '#2E7DFF', // electric blue
  primaryDark: '#0A3DB8', // deep royal blue
  primaryLight: '#12C8F5', // cyan edge glow
  secondary: '#FFB720', // amber beam
  secondaryLight: '#FFE45C', // golden highlight
  tertiary: '#FF7A0F', // orange fold
  tertiaryDark: '#E85D00',

  // Surfaces (navy of the logo background)
  dark: '#02082B',
  background: '#02082B',
  surface: '#0B1440',
  surfaceAlt: '#16215A',
  border: '#27346F',

  // Neutrals
  white: '#FFFFFF',
  gray: '#D5DBEC',
  textMuted: '#8D97BD',

  // States
  success: '#34D399',
  error: '#FF4D61',
  warningTint: 'rgba(255, 183, 32, 0.12)',
  warningBorder: 'rgba(255, 183, 32, 0.28)',
  primaryTint: 'rgba(46, 125, 255, 0.10)',
  overlay: 'rgba(2, 8, 43, 0.75)',
  shadow: '#000',

  // Splash base; the brand colors glow on top of it
  splashTop: '#0F2A6E',
  splashMid: '#1A2563',
  splashBottom: '#2B2152',

  // Drawer gradient: royal blue through indigo into plum
  drawerTop: '#14398F',
  drawerMid: '#2B2874',
  drawerBottom: '#4B2263',
  ink: '#16181F',

  // One accent per drawer item
  navArchive: '#7657E8',
  navTrash: '#E0484F',
  violet: '#7657E8',
  // Fold color of notes that have none picked
  noteAccents: ['#12C8F5', '#7657E8', '#34D399', '#FF6B8B', '#FF9F45'],
  scrim: 'rgba(0, 0, 0, 0.45)',

  // White at the strengths note cards use
  hairline: 'rgba(255, 255, 255, 0.05)',
  ring: 'rgba(255, 255, 255, 0.3)',
  textFaint: 'rgba(255, 255, 255, 0.4)',
  textSoft: 'rgba(255, 255, 255, 0.9)',

  // Frosted glass surfaces
  glassFill: 'rgba(255, 255, 255, 0.07)',
  glassBorder: 'rgba(255, 255, 255, 0.14)',
  glassSheen: 'rgba(255, 255, 255, 0.10)',
};

export const lightColors = {
  ...baseColors,
  // The app is dark-only for now; add light-mode overrides here.
};

export const darkColors = {
  ...baseColors,
};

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
    glass: { boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.28)' },
    depth1: {
      shadowColor: baseColors.shadow,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
      elevation: 2,
    },
    depth2: {
      shadowColor: baseColors.shadow,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 6,
    },
    depth3: {
      shadowColor: baseColors.shadow,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 12,
    },
  },
};

export const colors = darkColors;
export const { typography, spacing, gap, borderRadius, elevation } = shared;

export const theme = {
  ...shared,
  colors,
  palettes: {
    light: lightColors,
    dark: darkColors,
  },
};
