export const SkedColors = {
  ink: '#0A0A0A',          // True near-black — logo canvas
  slab: '#141414',         // Card/surface — subtle mechanical lift
  slabElevated: '#1A1A1A', // Slightly raised card surface
  rule: '#252525',         // Dividers, borders — mechanical hairline
  chalk: '#E8E6E3',        // Primary text — warm off-white
  slate: '#7A7774',        // Secondary/metadata — warm mid-grey
  blaze: '#FF6B1A',        // Logo orange — THE ONLY chromatic accent

  // Aliases & Semantics
  background: '#0A0A0A',
  surface: '#141414',
  card: '#141414',
  border: '#252525',
  accent: '#FF6B1A',
  textPrimary: '#E8E6E3',
  textSecondary: '#7A7774',
  textMuted: '#5A5856',

  // Status & Alerts
  success: '#22C55E',
  warning: '#FF6B1A',
  error: '#FF4D4D',
  dangerRed: '#EF4444',

  // Timing State Colors (Departures Board)
  onGoingGreen: '#10B981',
  upcomingBlue: '#38BDF8',
  upcomingOrange: '#FF8533',
  pendingIndigo: '#818CF8',
  overGrey: '#71717A',
  overBar: '#383838',
} as const;

export const SkedFonts = {
  displayBold: 'BarlowCondensed_700Bold',
  displaySemiBold: 'BarlowCondensed_600SemiBold',
  bodyRegular: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
} as const;

export const SkedRadius = {
  input: 4,
  card: 6,
  sheet: 12,
  pill: 999,
} as const;
