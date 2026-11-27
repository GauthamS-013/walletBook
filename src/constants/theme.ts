import { Platform } from 'react-native';

// ─── Brand colors (WalletBook Figma Palette) ──────────────────────────────────
export const Brand = {
  bg: '#1D2215',                  // Deep olive-charcoal canvas
  surface: 'rgba(255,255,255,0.10)', // Translucent glass card / input / tab bar
  surfaceSolid: '#2B3022',        // Solid equivalent for modals/menus
  primary: '#BBFF3D',             // Volt lime accent
  primaryText: '#000000',         // Text on volt lime
  primarySubText: '#565656',      // Subtitle on volt lime
  income: '#3CF832',              // Bright green income
  expense: '#FF5E5E',             // Coral red expense
  white: '#FFFFFF',
  muted: '#AEAEB2',
  borderSubtle: 'rgba(255,255,255,0.16)',
  borderAccent: '#BBFF3D',
} as const;

const palette = {
  text: Brand.white,
  textSecondary: Brand.muted,
  background: Brand.bg,
  backgroundElement: Brand.surface,
  backgroundSelected: 'rgba(187,255,61,0.16)',
  primary: Brand.primary,
  income: Brand.income,
  expense: Brand.expense,
  border: Brand.borderSubtle,
} as const;

// ─── Light / Dark palettes (Unified WalletBook dark-olive theme) ─────────────
export const Colors = {
  light: palette,
  dark: palette,
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

// ─── Typography ───────────────────────────────────────────────────────────────
export const Fonts = Platform.select({
  ios: { sans: 'Menlo', serif: 'ui-serif', rounded: 'Menlo', mono: 'Menlo' },
  android: { sans: 'monospace', serif: 'serif', rounded: 'monospace', mono: 'monospace' },
  default: { sans: 'monospace', serif: 'serif', rounded: 'monospace', mono: 'monospace' },
  web: {
    sans: "'Intel One Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    serif: 'var(--font-serif)',
    rounded: "'Intel One Mono', ui-monospace, monospace",
    mono: "'Intel One Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
});

export const MonoFont = Fonts?.mono ?? 'monospace';

// ─── Spacing ──────────────────────────────────────────────────────────────────
export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
  seven: 64,
} as const;

// ─── Layout ───────────────────────────────────────────────────────────────────
export const TAB_BAR_HEIGHT = 54;
export const TAB_BAR_BOTTOM_OFFSET = 10;
/** @deprecated use TAB_BAR_HEIGHT + insets.bottom instead */
export const BottomTabInset = TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_OFFSET;
export const MaxContentWidth = 800;

export const CARD_RADIUS = 17;
export const CHIP_RADIUS = 14;
export const PILL_RADIUS = 100;
