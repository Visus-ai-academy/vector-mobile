import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { desbloquear, precisaDesbloquear } from '@/lib/sessao/biometria';

/**
 * Bloqueia na abertura e depois de 5 minutos em segundo plano, enquanto houver sessão no aparelho.
 * Desbloqueia com biometria ou, sem ela, com o PIN do sistema.
 */
export function useBloqueioDoApp(ativo: boolean) {
  const [bloqueado, setBloqueado] = useState(ativo);
  const foiParaSegundoPlanoEm = useRef<number | null>(null);

  useEffect(() => {
    if (!ativo) setBloqueado(false);
  }, [ativo]);

  useEffect(() => {
    const assinatura = AppState.addEventListener('change', (estado) => {
      if (estado === 'background') foiParaSegundoPlanoEm.current = Date.now();
      if (estado === 'active') {
        if (ativo && precisaDesbloquear(foiParaSegundoPlanoEm.current, Date.now())) {
          setBloqueado(true);
        }
        foiParaSegundoPlanoEm.current = null;
      }
    });
    return () => assinatura.remove();
  }, [ativo]);

  const pedirDesbloqueio = useCallback(async () => {
    const resultado = await desbloquear();
    if (resultado !== 'recusado') setBloqueado(false);
  }, []);

  return { bloqueado: ativo && bloqueado, pedirDesbloqueio };
}
