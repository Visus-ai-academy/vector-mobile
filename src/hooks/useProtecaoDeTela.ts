import { useFocusEffect } from 'expo-router';
import { allowScreenCaptureAsync, preventScreenCaptureAsync } from 'expo-screen-capture';
import { useCallback } from 'react';

/** Bloqueia captura e gravação de tela só enquanto a tela está em foco (ex.: uma aba). */
export function useProtecaoDeTelaEmFoco(chave: string): void {
  useFocusEffect(
    useCallback(() => {
      void preventScreenCaptureAsync(chave);
      return () => {
        void allowScreenCaptureAsync(chave);
      };
    }, [chave]),
  );
}
