import { Appearance, ColorSchemeName } from 'react-native';

export const DarkColors = {
    // Brand
    primary: '#FF6B00',
    primaryLight: '#FF8C38',
    primaryDark: '#D45500',
    primarySurface: 'rgba(255,107,0,0.12)',

    // Status colors
    success: '#22C55E',
    successSurface: 'rgba(34,197,94,0.12)',
    warning: '#F59E0B',
    warningSurface: 'rgba(245,158,11,0.12)',
    danger: '#EF4444',
    dangerSurface: 'rgba(239,68,68,0.12)',
    info: '#3B82F6',
    infoSurface: 'rgba(59,130,246,0.12)',

    // Dark theme (default)
    background: '#0F1117',
    surface: '#1A1D27',
    surfaceElevated: '#222536',
    border: '#2A2D3E',
    borderLight: 'rgba(255,255,255,0.06)',

    // Text
    textPrimary: '#F0F2FF',
    textSecondary: '#8B8FA8',
    textTertiary: '#5A5D72',
    textInverse: '#FFFFFF',

    // Gradients (use as array)
    gradientPrimary: ['#FF6B00', '#FF9A3C'] as const,
    gradientDark: ['#1A1D27', '#222536'] as const,
    gradientBlue: ['#1E3A5F', '#3B82F6'] as const,
    gradientGreen: ['#064E3B', '#22C55E'] as const,
    gradientPurple: ['#2D1B69', '#7C3AED'] as const,

    // Card per KPI type
    kpiGradients: {
        disponible: ['#1A1D27', '#222536'] as const,
        en_attente: ['#2D1B69', '#4C1D95'] as const,
        en_cours: ['#1E3A5F', '#1D4ED8'] as const,
        terminee: ['#064E3B', '#065F46'] as const,
        revenue: ['#7C2D12', '#B45309'] as const,
        commission: ['#831843', '#BE185D'] as const,
        acceptance: ['#134E4A', '#0F766E'] as const,
        avgTime: ['#1E1B4B', '#4338CA'] as const,
    },
} as const;

export const LightColors = {
    // Brand
    primary: '#F97316',
    primaryLight: '#FB923C',
    primaryDark: '#C2410C',
    primarySurface: 'rgba(249,115,22,0.12)',

    // Status colors
    success: '#16A34A',
    successSurface: 'rgba(22,163,74,0.12)',
    warning: '#D97706',
    warningSurface: 'rgba(217,119,6,0.12)',
    danger: '#DC2626',
    dangerSurface: 'rgba(220,38,38,0.12)',
    info: '#2563EB',
    infoSurface: 'rgba(37,99,235,0.12)',

    // Light theme
    background: '#F7F8FB',
    surface: '#FFFFFF',
    surfaceElevated: '#EEF1F7',
    border: '#DCE3EE',
    borderLight: 'rgba(15,23,42,0.06)',

    // Text
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textTertiary: '#64748B',
    textInverse: '#FFFFFF',

    // Gradients (use as array)
    gradientPrimary: ['#F97316', '#FB923C'] as const,
    gradientDark: ['#FFFFFF', '#EEF1F7'] as const,
    gradientBlue: ['#DBEAFE', '#60A5FA'] as const,
    gradientGreen: ['#DCFCE7', '#4ADE80'] as const,
    gradientPurple: ['#EDE9FE', '#A78BFA'] as const,

    // Card per KPI type
    kpiGradients: {
        disponible: ['#FFFFFF', '#EEF1F7'] as const,
        en_attente: ['#FEF3C7', '#FDE68A'] as const,
        en_cours: ['#DBEAFE', '#BFDBFE'] as const,
        terminee: ['#DCFCE7', '#BBF7D0'] as const,
        revenue: ['#FFEDD5', '#FED7AA'] as const,
        commission: ['#FCE7F3', '#FBCFE8'] as const,
        acceptance: ['#CCFBF1', '#99F6E4'] as const,
        avgTime: ['#EDE9FE', '#DDD6FE'] as const,
    },
} as const;

export type AppColors = typeof DarkColors | typeof LightColors;

export const resolveColors = (scheme: ColorSchemeName | null | undefined): AppColors =>
    scheme === 'light' ? LightColors : DarkColors;

export const Colors: AppColors = resolveColors(Appearance.getColorScheme());

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
} as const;

export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    full: 9999,
} as const;

export const Typography = {
    h1: { fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.5 },
    h2: { fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.3 },
    h3: { fontSize: 18, fontWeight: '600' as const },
    h4: { fontSize: 16, fontWeight: '600' as const },
    body: { fontSize: 14, fontWeight: '400' as const },
    bodyMedium: { fontSize: 14, fontWeight: '500' as const },
    bodySemiBold: { fontSize: 14, fontWeight: '600' as const },
    caption: { fontSize: 12, fontWeight: '400' as const },
    captionMedium: { fontSize: 12, fontWeight: '500' as const },
    micro: { fontSize: 10, fontWeight: '500' as const },
} as const;

export const Shadows = {
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 3,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    colored: (color: string) => ({
        shadowColor: color,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    }),
} as const;
