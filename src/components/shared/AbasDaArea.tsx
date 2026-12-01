import { Redirect, Tabs } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';

import type { Perfil } from '@/lib/api/contrato';
import { useSessao } from '@/lib/sessao/SessaoProvider';
import { ENDERECO_DA_ENTRADA } from '@/types/areas';

export interface Aba {
  /** Nome do arquivo da rota dentro do grupo, sem extensão. */
  rota: string;
  titulo: string;
  Icone: LucideIcon;
}

/** Barra inferior de uma área. Só abre se o perfil ativo for o da área. */
export function AbasDaArea({ perfil, abas }: { perfil: Perfil; abas: Aba[] }) {
  const { carregando, perfilAtivo } = useSessao();
  if (carregando) return null;
  if (perfilAtivo !== perfil) return <Redirect href={ENDERECO_DA_ENTRADA} />;
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      {abas.map(({ rota, titulo, Icone }) => (
        <Tabs.Screen
          key={rota}
          name={rota}
          options={{
            title: titulo,
            tabBarIcon: ({ color, size }) => <Icone color={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}
