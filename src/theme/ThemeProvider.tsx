import React, { createContext, useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';

const colors = {
  primary: '#FF5A5F',
  background: '#FFFFFF',
  text: '#222222',
  mutedText: '#6B6B6B',
  card: '#F7F7F7',
  success: '#2ECC71',
  warning: '#F5A623',
  error: '#D0021B',
  border: '#E0E0E0',
};

const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

const radii = {
  sm: 6,
  md: 12,
  lg: 20,
};

const typography = {
  fontFamily: Platform.select({ ios: 'System', android: 'System', default: 'System' }),
};

export const theme = {
  colors,
  spacing,
  radii,
  typography,
};

type Theme = typeof theme;

const ThemeContext = createContext<Theme>(theme);

export const useTheme = () => useContext(ThemeContext);

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar style="dark" />
      {children}
    </ThemeContext.Provider>
  );
};

