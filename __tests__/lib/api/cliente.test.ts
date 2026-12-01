import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { criarClienteDaApi } from '@/lib/api/cliente';
import type { Perfil } from '@/lib/api/contrato';
import { ErroDaApi } from '@/lib/api/erros';
import type { ArmazenamentoDaSessao } from '@/lib/sessao/armazenamento';

const URL_BASE = 'https://vector.teste';
const Saudacao = z.object({ texto: z.string() });

function resposta(status: number, corpo: unknown): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function tokens(perfil: Perfil, sufixo: string) {
  return {
    ok: true,
    data: {
      perfil,
      token_de_acesso: `acesso-${sufixo}`,
      token_de_renovacao: `renovacao-${sufixo}`,
      acesso_expira_em: '2026-12-01T12:10:00Z',
    },
  };
}

function armazenamentoEmMemoria(inicial: Partial<Record<Perfil, string>> = {}) {
  const tokensGuardados = new Map<Perfil, string>(Object.entries(inicial) as [Perfil, string][]);
  const armazenamento: ArmazenamentoDaSessao = {
    salvarTokenDeRenovacao: async (perfil, token) => {
      tokensGuardados.set(perfil, token);
    },
    lerTokenDeRenovacao: async (perfil) => tokensGuardados.get(perfil) ?? null,
    removerTokenDeRenovacao: async (perfil) => {
      tokensGuardados.delete(perfil);
    },
  };
  return { armazenamento, tokensGuardados };
}

function montar(
  perfil: Perfil,
  fetchFalso: typeof fetch,
  inicial: Partial<Record<Perfil, string>>,
) {
  const { armazenamento, tokensGuardados } = armazenamentoEmMemoria(inicial);
  const aoEncerrarSessao = vi.fn();
  const cliente = criarClienteDaApi({
    perfil,
    urlBase: URL_BASE,
    armazenamento,
    aoEncerrarSessao,
    fetch: fetchFalso,
  });
  return { cliente, tokensGuardados, aoEncerrarSessao };
}

describe('cliente da API', () => {
  it('envia o token de acesso no header Authorization: Bearer', async () => {
    const fetchFalso = vi.fn<typeof fetch>(async () =>
      resposta(200, { ok: true, data: { texto: 'ok' } }),
    );
    const { cliente } = montar('paciente', fetchFalso, {});
    cliente.definirTokenDeAcesso('acesso-1');

    const dados = await cliente.requisitar({ caminho: '/paciente/inicio', schema: Saudacao });

    expect(dados).toEqual({ texto: 'ok' });
    const [url, init] = fetchFalso.mock.calls[0] ?? [];
    expect(url).toBe(`${URL_BASE}/api/app/v1/paciente/inicio`);
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer acesso-1');
  });

  it('com dois 401 simultâneos renova o token uma vez só e repete as duas requisições', async () => {
    let renovacoes = 0;
    const fetchFalso = vi.fn<typeof fetch>(async (url, init) => {
      const endereco = String(url);
      if (endereco.endsWith('/identidade/refresh')) {
        renovacoes += 1;
        await new Promise((resolver) => setTimeout(resolver, 10));
        return resposta(200, tokens('profissional', 'novo'));
      }
      const autorizacao = new Headers(init?.headers).get('Authorization');
      if (autorizacao === 'Bearer acesso-novo')
        return resposta(200, { ok: true, data: { texto: endereco } });
      return resposta(401, { ok: false, data: null, error: 'Expirado', code: 'token_expirado' });
    });
    const { cliente, tokensGuardados } = montar('profissional', fetchFalso, {
      profissional: 'renovacao-antigo',
    });
    cliente.definirTokenDeAcesso('acesso-antigo');

    const [a, b] = await Promise.all([
      cliente.requisitar({ caminho: '/profissional/hoje', schema: Saudacao }),
      cliente.requisitar({ caminho: '/profissional/agenda', schema: Saudacao }),
    ]);

    expect(renovacoes).toBe(1);
    expect(a.texto).toContain('/profissional/hoje');
    expect(b.texto).toContain('/profissional/agenda');
    expect(tokensGuardados.get('profissional')).toBe('renovacao-novo');
  });

  it('falha da renovação encerra só a sessão daquele perfil', async () => {
    const fetchFalso = vi.fn<typeof fetch>(async (url) => {
      if (String(url).endsWith('/identidade/refresh')) {
        return resposta(401, { ok: false, data: null, error: 'Revogado', code: 'sessao_revogada' });
      }
      return resposta(401, { ok: false, data: null, error: 'Expirado', code: 'token_expirado' });
    });
    const { cliente, tokensGuardados, aoEncerrarSessao } = montar('gestor', fetchFalso, {
      gestor: 'renovacao-gestor',
      paciente: 'renovacao-paciente',
    });
    cliente.definirTokenDeAcesso('acesso-gestor');

    const erro = await cliente
      .requisitar({ caminho: '/gestor/inicio', schema: Saudacao })
      .catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroDaApi);
    expect((erro as ErroDaApi).code).toBe('sessao_encerrada');
    expect(aoEncerrarSessao).toHaveBeenCalledTimes(1);
    expect(aoEncerrarSessao).toHaveBeenCalledWith('gestor');
    expect(tokensGuardados.has('gestor')).toBe(false);
    expect(tokensGuardados.get('paciente')).toBe('renovacao-paciente');
  });

  it('não aceita tokens de outro perfil na renovação', async () => {
    const fetchFalso = vi.fn<typeof fetch>(async (url) => {
      if (String(url).endsWith('/identidade/refresh')) return resposta(200, tokens('gestor', 'x'));
      return resposta(401, { ok: false, data: null, error: 'Expirado', code: 'token_expirado' });
    });
    const { cliente, aoEncerrarSessao } = montar('paciente', fetchFalso, {
      paciente: 'renovacao-paciente',
    });
    cliente.definirTokenDeAcesso('acesso-paciente');

    await expect(
      cliente.requisitar({ caminho: '/paciente/inicio', schema: Saudacao }),
    ).rejects.toMatchObject({ code: 'sessao_encerrada' });
    expect(aoEncerrarSessao).toHaveBeenCalledWith('paciente');
  });

  it('resposta fora do schema vira ErroDaApi tipado', async () => {
    const fetchFalso = vi.fn<typeof fetch>(async () =>
      resposta(200, { ok: true, data: { outro_campo: 1 } }),
    );
    const { cliente } = montar('paciente', fetchFalso, {});
    cliente.definirTokenDeAcesso('acesso-1');

    const erro = await cliente
      .requisitar({ caminho: '/paciente/inicio', schema: Saudacao })
      .catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ErroDaApi);
    expect(erro).toMatchObject({ status: 200, code: 'resposta_invalida' });
  });

  it('erro da API chega com status, code e mensagem do servidor', async () => {
    const fetchFalso = vi.fn<typeof fetch>(async () =>
      resposta(400, {
        ok: false,
        data: null,
        error: 'CPF não encontrado.',
        code: 'cpf_nao_encontrado',
      }),
    );
    const { cliente } = montar('paciente', fetchFalso, {});

    await expect(
      cliente.requisitar({
        caminho: '/identidade/paciente/identificar',
        metodo: 'POST',
        corpo: {},
        schema: Saudacao,
        autenticada: false,
      }),
    ).rejects.toMatchObject({
      status: 400,
      code: 'cpf_nao_encontrado',
      mensagem: 'CPF não encontrado.',
    });
  });

  it('sem resposta do servidor vira erro de conexão', async () => {
    const fetchFalso = vi.fn<typeof fetch>(async () => {
      throw new TypeError('Network request failed');
    });
    const { cliente } = montar('paciente', fetchFalso, {});

    await expect(
      cliente.requisitar({ caminho: '/x', schema: Saudacao, autenticada: false }),
    ).rejects.toMatchObject({ status: 0, code: 'sem_conexao' });
  });

  it('cancela a requisição depois do tempo limite', async () => {
    const fetchFalso = vi.fn<typeof fetch>(
      (_url, init) =>
        new Promise((_resolver, rejeitar) => {
          init?.signal?.addEventListener('abort', () =>
            rejeitar(new DOMException('Abortado', 'AbortError')),
          );
        }),
    );
    const { armazenamento } = armazenamentoEmMemoria();
    const cliente = criarClienteDaApi({
      perfil: 'paciente',
      urlBase: URL_BASE,
      armazenamento,
      aoEncerrarSessao: vi.fn(),
      fetch: fetchFalso,
      tempoLimiteMs: 20,
    });

    await expect(
      cliente.requisitar({ caminho: '/x', schema: Saudacao, autenticada: false }),
    ).rejects.toMatchObject({ code: 'tempo_esgotado' });
  });
});
