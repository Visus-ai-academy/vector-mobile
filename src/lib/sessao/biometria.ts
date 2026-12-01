import * as LocalAuthentication from 'expo-local-authentication';

export const TEMPO_EM_SEGUNDO_PLANO_MS = 5 * 60 * 1000;

export type ResultadoDoDesbloqueio = 'desbloqueado' | 'recusado' | 'sem_bloqueio_no_aparelho';

/** Depois de 5 minutos em segundo plano o app volta bloqueado. */
export function precisaDesbloquear(foiParaSegundoPlanoEm: number | null, agora: number): boolean {
  if (foiParaSegundoPlanoEm === null) return false;
  return agora - foiParaSegundoPlanoEm >= TEMPO_EM_SEGUNDO_PLANO_MS;
}

/** Biometria; sem biometria cadastrada, o próprio sistema oferece o PIN (ou senha) do aparelho. */
export async function desbloquear(): Promise<ResultadoDoDesbloqueio> {
  const nivel = await LocalAuthentication.getEnrolledLevelAsync();
  if (nivel === LocalAuthentication.SecurityLevel.NONE) return 'sem_bloqueio_no_aparelho';
  const resultado = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Desbloquear o Vector',
    cancelLabel: 'Cancelar',
    fallbackLabel: 'Usar código do aparelho',
    disableDeviceFallback: false,
  });
  return resultado.success ? 'desbloqueado' : 'recusado';
}
