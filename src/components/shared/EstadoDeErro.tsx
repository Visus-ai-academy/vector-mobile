import { View } from 'react-native';

import { Botao } from '@/components/ui/Botao';
import { Texto } from '@/components/ui/Texto';

interface PropsDoEstadoDeErro {
  mensagem: string;
  aoTentarNovamente?: () => void;
}

export function EstadoDeErro({ mensagem, aoTentarNovamente }: PropsDoEstadoDeErro) {
  return (
    <View role="alert" className="border-destructive gap-3 rounded-md border p-4">
      <Texto variante="erro">{mensagem}</Texto>
      {aoTentarNovamente ? (
        <Botao variante="contorno" tamanho="pequeno" onPress={aoTentarNovamente}>
          <Texto>Tentar novamente</Texto>
        </Botao>
      ) : null}
    </View>
  );
}
