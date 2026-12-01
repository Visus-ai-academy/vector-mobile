import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Combina classes do Tailwind resolvendo conflitos (padrão do react-native-reusables). */
export function cn(...entradas: ClassValue[]) {
  return twMerge(clsx(entradas));
}
