import { View } from 'react-native';

import { Botao } from '@/components/ui/Botao';
import { Texto } from '@/components/ui/Texto';
import type { Perfil } from '@/lib/api/contrato';
import { useSessao } from '@/lib/sessao/SessaoProvider';
import { NOME_DO_PERFIL } from '@/types/areas';

/** Mostra o perfil ativo. A unidade ou clínica entra quando a rota GET /sessao existir. */
export function CabecalhoDoPerfil({ perfil }: { perfil: Perfil }) {
  const { semLogin, sair } = useSessao();
  return (
    <View className="border-border flex-row items-center justify-between border-b px-4 py-3">
      <View>
        <Texto variante="subtitulo">{NOME_DO_PERFIL[perfil]}</Texto>
        {__DEV__ && semLogin ? <Texto variante="secundario">Modo de desenvolvimento</Texto> : null}
      </View>
      <Botao variante="fantasma" tamanho="pequeno" onPress={() => void sair()}>
        <Texto>Sair</Texto>
      </Botao>
    </View>
  );
}
