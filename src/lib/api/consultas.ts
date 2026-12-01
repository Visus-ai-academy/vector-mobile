import { QueryClient } from '@tanstack/react-query';

import { ErroDaApi } from '@/lib/api/erros';

/** Erro 4xx não melhora repetindo; falha de rede e 5xx tentam mais duas vezes. */
export function criarClienteDeConsultas(): QueryClient {
  const deveRepetir = (falhas: number, erro: unknown) => {
    if (erro instanceof ErroDaApi && erro.status >= 400 && erro.status < 500) return false;
    return falhas < 2;
  };
  return new QueryClient({
    defaultOptions: {
      queries: { retry: deveRepetir, staleTime: 30_000 },
      mutations: { retry: false },
    },
  });
}
