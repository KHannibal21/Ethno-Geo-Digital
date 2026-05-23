/**
 * Тема приложения Ethno-Geo-Digital.
 * Включает цвета, типографику, отступы, радиусы и тени.
 */

import { Platform } from 'react-native';

// ==================== ЦВЕТА ====================

const tintColorLight = '#4A6A3B';    // степной зелёный
const tintColorDark = '#C2A15B';     // терракотово-золотой

export const Colors = {
  light: {
    // Базовые
    text: '#1C2A1B',
    background: '#FCFAF2',
    tint: tintColorLight,
    icon: '#6E7D64',
    tabIconDefault: '#9AAE8F',
    tabIconSelected: tintColorLight,

    // Дополнительные
    card: '#FFFFFF',
    border: '#E2E6DD',
    secondaryText: '#5C6E54',
    accent: '#D9B48B',
    error: '#C45C5C',
    success: '#6B8C5C',
    warning: '#E6B85C',
    overlay: 'rgba(0,0,0,0.05)',
  },
  dark: {
    text: '#F0F2E9',
    background: '#1A2417',
    tint: tintColorDark,
    icon: '#A7B89E',
    tabIconDefault: '#6A7D62',
    tabIconSelected: tintColorDark,

    card: '#2A3525',
    border: '#3A4532',
    secondaryText: '#BCC9B4',
    accent: '#C2A15B',
    error: '#E67A7A',
    success: '#8BB573',
    warning: '#F0C674',
    overlay: 'rgba(255,255,255,0.05)',
  },
} as const;

// ==================== ТИПОГРАФИКА ====================

const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

const lineHeights = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 28,
  xl: 32,
  xxl: 36,
  xxxl: 44,
  huge: 52,
} as const;

// Шрифты для разных платформ
const fontFamily = Platform.select({
  ios: {
    regular: 'system-ui',
    medium: 'system-ui',
    semibold: 'system-ui',
    bold: 'system-ui',
  },
  android: {
    regular: 'normal',
    medium: 'normal',
    semibold: 'normal',
    bold: 'normal',
  },
  web: {
    regular: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    medium: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    semibold: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    bold: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
});

export const Typography = {
  // Стили текста
  title: {
    fontSize: fontSizes.xxxl,
    lineHeight: lineHeights.xxxl,
    fontWeight: 'bold' as const,
    fontFamily: fontFamily.bold,
  },
  heading1: {
    fontSize: fontSizes.xxl,
    lineHeight: lineHeights.xxl,
    fontWeight: 'bold' as const,
    fontFamily: fontFamily.bold,
  },
  heading2: {
    fontSize: fontSizes.xl,
    lineHeight: lineHeights.xl,
    fontWeight: '600' as const,
    fontFamily: fontFamily.semibold,
  },
  body: {
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    fontWeight: '400' as const,
    fontFamily: fontFamily.regular,
  },
  bodySmall: {
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    fontWeight: '400' as const,
    fontFamily: fontFamily.regular,
  },
  caption: {
    fontSize: fontSizes.xs,
    lineHeight: lineHeights.xs,
    fontWeight: '400' as const,
    fontFamily: fontFamily.regular,
  },
  button: {
    fontSize: fontSizes.md,
    lineHeight: lineHeights.md,
    fontWeight: '600' as const,
    fontFamily: fontFamily.semibold,
  },
} as const;

// ==================== ОТСТУПЫ ====================

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

// ==================== РАДИУСЫ ====================

export const BorderRadius = {
  sm: 6,
  md: 12,
  lg: 18,
  xl: 24,
  round: 999,
} as const;

// ==================== ТЕНИ ====================

export const Shadows = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
} as const;

// ==================== ОБЩАЯ ТЕМА (для удобства) ====================

export const Theme = {
  colors: Colors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
} as const;

// Тип для использования в styled-components или StyleSheet
export type AppTheme = typeof Theme;