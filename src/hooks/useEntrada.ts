import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';

import { type Perfil, RespostaDaEntrada, TokensDaSessao } from '@/lib/api/contrato';
import { useSessao } from '@/lib/sessao/SessaoProvider';
import { ENDERECO_DA_AREA } from '@/types/areas';

interface PedidoDeEntrada {
  perfil: Perfil;
  caminho: string;
  corpo: Record<string, string>;
}

/**
 * Envia o formulário provisório para a rota de identidade do plano. Se vierem tokens, abre a área do
 * perfil que o servidor devolveu (pode ser outro que o escolhido). Etapas seguintes (código e segundo
 * fator) ainda não existem no app.
 */
export function useEntrada() {
  const { cliente, entrar } = useSessao();
  const [etapaPendente, setEtapaPendente] = useState(false);

  const mutacao = useMutation({
    mutationFn: ({ perfil, caminho, corpo }: PedidoDeEntrada) =>
      cliente(perfil).requisitar({
        caminho,
        metodo: 'POST',
        corpo,
        schema: RespostaDaEntrada,
        autenticada: false,
      }),
    onSuccess: async (resposta) => {
      const tokens = TokensDaSessao.safeParse(resposta);
      if (!tokens.success) {
        setEtapaPendente(true);
        return;
      }
      await entrar(tokens.data);
      router.replace(ENDERECO_DA_AREA[tokens.data.perfil]);
    },
  });

  return { ...mutacao, etapaPendente };
}
