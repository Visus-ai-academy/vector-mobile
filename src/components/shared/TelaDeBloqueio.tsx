import { useEffect } from 'react';
import { View } from 'react-native';

import { Botao } from '@/components/ui/Botao';
import { Texto } from '@/components/ui/Texto';

/** Cobre o app inteiro até o desbloqueio. Pede a biometria assim que aparece. */
export function TelaDeBloqueio({ aoDesbloquear }: { aoDesbloquear: () => void }) {
  useEffect(() => {
    aoDesbloquear();
  }, [aoDesbloquear]);

  return (
    <View className="bg-background absolute inset-0 items-center justify-center gap-4 p-6">
      <Texto variante="titulo">Vector bloqueado</Texto>
      <Texto variante="secundario" className="text-center">
        Use a biometria ou o código do aparelho para continuar.
      </Texto>
      <Botao onPress={aoDesbloquear}>
        <Texto>Desbloquear</Texto>
      </Botao>
    </View>
  );
}
