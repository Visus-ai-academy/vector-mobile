import { SafeAreaView } from 'react-native-safe-area-context';

import { CabecalhoDoPerfil } from '@/components/shared/CabecalhoDoPerfil';
import { EstadoVazio } from '@/components/shared/EstadoVazio';
import { Texto } from '@/components/ui/Texto';
import type { Perfil } from '@/lib/api/contrato';

/** Aba ainda sem conteúdo: só o perfil, o título e o aviso. */
export function TelaProvisoria({ perfil, titulo }: { perfil: Perfil; titulo: string }) {
  return (
    <SafeAreaView edges={['top']} className="bg-background flex-1">
      <CabecalhoDoPerfil perfil={perfil} />
      <Texto variante="titulo" className="px-4 pt-6">
        {titulo}
      </Texto>
      <EstadoVazio mensagem="Conteúdo em preparação." />
    </SafeAreaView>
  );
}
