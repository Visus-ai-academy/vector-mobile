import * as LocalAuthentication from 'expo-local-authentication';
import { describe, expect, it, vi } from 'vitest';

import { desbloquear, precisaDesbloquear, TEMPO_EM_SEGUNDO_PLANO_MS } from '@/lib/sessao/biometria';

describe('biometria', () => {
  it('pede desbloqueio só depois de 5 minutos em segundo plano', () => {
    const saiu = 1_000_000;
    expect(precisaDesbloquear(saiu, saiu + TEMPO_EM_SEGUNDO_PLANO_MS - 1)).toBe(false);
    expect(precisaDesbloquear(saiu, saiu + TEMPO_EM_SEGUNDO_PLANO_MS)).toBe(true);
    expect(precisaDesbloquear(null, saiu)).toBe(false);
  });

  it('permite cair para o PIN do sistema', async () => {
    await desbloquear();
    expect(LocalAuthentication.authenticateAsync).toHaveBeenCalledWith(
      expect.objectContaining({ disableDeviceFallback: false }),
    );
  });

  it('informa quando o aparelho não tem bloqueio de tela', async () => {
    vi.mocked(LocalAuthentication.getEnrolledLevelAsync).mockResolvedValueOnce(0);
    expect(await desbloquear()).toBe('sem_bloqueio_no_aparelho');
  });
});
