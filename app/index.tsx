import { Redirect } from 'expo-router';

import { useSessao } from '@/lib/sessao/SessaoProvider';
import { ENDERECO_DA_AREA, ENDERECO_DA_ENTRADA } from '@/types/areas';

export default function Inicio() {
  const { carregando, perfilAtivo } = useSessao();
  if (carregando) return null;
  return <Redirect href={perfilAtivo ? ENDERECO_DA_AREA[perfilAtivo] : ENDERECO_DA_ENTRADA} />;
}
