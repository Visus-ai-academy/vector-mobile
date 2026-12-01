import { View } from 'react-native';

import { Texto } from '@/components/ui/Texto';

export function EstadoVazio({ mensagem }: { mensagem: string }) {
  return (
    <View className="flex-1 items-center justify-center p-6">
      <Texto variante="secundario" className="text-center">
        {mensagem}
      </Texto>
    </View>
  );
}
