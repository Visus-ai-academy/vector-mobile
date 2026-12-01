import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';

/** Cores dos tokens de src/global.css para a navegação (barra de abas, cabeçalhos). */
export const TEMA_DA_NAVEGACAO: Record<'claro' | 'escuro', Theme> = {
  claro: {
    ...DefaultTheme,
    colors: {
      background: 'hsl(0 0% 100%)',
      border: 'hsl(0 0% 89.8%)',
      card: 'hsl(0 0% 100%)',
      notification: 'hsl(0 84.2% 60.2%)',
      primary: 'hsl(0 0% 9%)',
      text: 'hsl(0 0% 3.9%)',
    },
  },
  escuro: {
    ...DarkTheme,
    colors: {
      background: 'hsl(0 0% 3.9%)',
      border: 'hsl(0 0% 14.9%)',
      card: 'hsl(0 0% 3.9%)',
      notification: 'hsl(0 70.9% 59.4%)',
      primary: 'hsl(0 0% 98%)',
      text: 'hsl(0 0% 98%)',
    },
  },
};
