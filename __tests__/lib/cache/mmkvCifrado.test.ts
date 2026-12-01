import { describe, expect, it } from 'vitest';

import { abrirCacheCifrado } from '@/lib/cache/mmkvCifrado';

describe('abrirCacheCifrado', () => {
  it('usa a mesma chave de criptografia, guardada no SecureStore, entre aberturas', async () => {
    const primeiro = (await abrirCacheCifrado('profissional')) as unknown as {
      encryptionKey: string;
    };
    const segundo = (await abrirCacheCifrado('profissional')) as unknown as {
      encryptionKey: string;
    };
    expect(primeiro.encryptionKey).toMatch(/^[0-9a-f]{32}$/);
    expect(segundo.encryptionKey).toBe(primeiro.encryptionKey);
  });

  it('gestor não guarda nada em disco', async () => {
    await expect(abrirCacheCifrado('gestor')).rejects.toThrow(/gestor/i);
  });
});
