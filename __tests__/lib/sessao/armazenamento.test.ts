import { describe, expect, it } from 'vitest';

import { armazenamentoDaSessao, perfisComSessaoNoAparelho } from '@/lib/sessao/armazenamento';

describe('armazenamentoDaSessao', () => {
  it('guarda o token de cada perfil numa chave separada', async () => {
    await armazenamentoDaSessao.salvarTokenDeRenovacao('paciente', 'renovacao-paciente');
    await armazenamentoDaSessao.salvarTokenDeRenovacao('gestor', 'renovacao-gestor');

    expect(await armazenamentoDaSessao.lerTokenDeRenovacao('paciente')).toBe('renovacao-paciente');
    expect(await armazenamentoDaSessao.lerTokenDeRenovacao('gestor')).toBe('renovacao-gestor');
    expect(await armazenamentoDaSessao.lerTokenDeRenovacao('profissional')).toBeNull();
  });

  it('remover o token de um perfil não afeta os outros', async () => {
    await armazenamentoDaSessao.salvarTokenDeRenovacao('paciente', 'renovacao-paciente');
    await armazenamentoDaSessao.salvarTokenDeRenovacao('profissional', 'renovacao-profissional');

    await armazenamentoDaSessao.removerTokenDeRenovacao('paciente');

    expect(await armazenamentoDaSessao.lerTokenDeRenovacao('paciente')).toBeNull();
    expect(await armazenamentoDaSessao.lerTokenDeRenovacao('profissional')).toBe(
      'renovacao-profissional',
    );
    expect(await perfisComSessaoNoAparelho()).toEqual(['profissional']);
  });
});
