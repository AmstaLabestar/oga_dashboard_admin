import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { DarkTheme, DefaultTheme, Theme } from '@react-navigation/native';
import { AppColors, DarkColors, LightColors } from './index';

type ThemeMode = 'dark' | 'light';

interface AppThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  colors: AppColors;
  navigationTheme: Theme;
}

const ThemeContext = createContext<AppThemeContextValue>({
  mode: 'dark',
  isDark: true,
  colors: DarkColors,
  navigationTheme: {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: DarkColors.primary,
      background: DarkColors.background,
      card: DarkColors.surface,
      text: DarkColors.textPrimary,
      border: DarkColors.border,
      notification: DarkColors.primary,
    },
  },
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const colorScheme = useColorScheme();
  const mode: ThemeMode = colorScheme === 'light' ? 'light' : 'dark';
  const isDark = mode === 'dark';
  const colors = isDark ? DarkColors : LightColors;

  const navigationTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.primary,
      },
    };
  }, [colors, isDark]);

  const value = useMemo<AppThemeContextValue>(
    () => ({
      mode,
      isDark,
      colors,
      navigationTheme,
    }),
    [colors, isDark, mode, navigationTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useAppTheme = () => useContext(ThemeContext);
