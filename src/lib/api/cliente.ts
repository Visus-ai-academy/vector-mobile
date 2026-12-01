import type { ZodType } from 'zod';

import { envelopeDeSucesso, type Perfil, RespostaDeErro, TokensDaSessao } from '@/lib/api/contrato';
import { CODIGOS_DO_APP, ErroDaApi } from '@/lib/api/erros';
import type { ArmazenamentoDaSessao } from '@/lib/sessao/armazenamento';

export const PREFIXO_DA_API = '/api/app/v1';
export const TEMPO_LIMITE_PADRAO_MS = 15_000;

const CAMINHO_DA_RENOVACAO = '/identidade/refresh';
const EnvelopeDosTokens = envelopeDeSucesso(TokensDaSessao);

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface Requisicao<T> {
  caminho: string;
  schema: ZodType<T>;
  metodo?: Metodo;
  corpo?: unknown;
  /** Padrão: true. As rotas de entrada não levam token. */
  autenticada?: boolean;
}

export interface OpcoesDoCliente {
  perfil: Perfil;
  urlBase: string;
  armazenamento: ArmazenamentoDaSessao;
  /** Chamado quando a renovação falha: a sessão DESTE perfil acabou. */
  aoEncerrarSessao: (perfil: Perfil) => void;
  fetch?: typeof fetch;
  tempoLimiteMs?: number;
}

export interface ClienteDaApi {
  readonly perfil: Perfil;
  requisitar<T>(requisicao: Requisicao<T>): Promise<T>;
  /** Guarda o token de acesso em memória e o de renovação no SecureStore. */
  iniciarSessao(tokens: TokensDaSessao): Promise<void>;
  definirTokenDeAcesso(token: string | null): void;
  /** Esquece os tokens deste perfil (memória e SecureStore). */
  encerrarSessao(): Promise<void>;
}

/**
 * Um cliente por perfil. O token de acesso só existe em memória, dentro desta instância; o de
 * renovação é lido do SecureStore na chave do próprio perfil. Assim um perfil nunca lê nem renova
 * o token de outro. Nada aqui registra token, CPF ou corpo de resposta em log.
 */
export function criarClienteDaApi(opcoes: OpcoesDoCliente): ClienteDaApi {
  const { perfil, armazenamento, aoEncerrarSessao } = opcoes;
  const urlBase = opcoes.urlBase.replace(/\/+$/, '');
  const executarFetch = opcoes.fetch ?? fetch;
  const tempoLimiteMs = opcoes.tempoLimiteMs ?? TEMPO_LIMITE_PADRAO_MS;

  let tokenDeAcesso: string | null = null;
  let renovacaoEmAndamento: Promise<string> | null = null;

  async function enviar(
    caminho: string,
    metodo: Metodo,
    corpo: unknown,
    token: string | null,
  ): Promise<Response> {
    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), tempoLimiteMs);
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (corpo !== undefined) headers['Content-Type'] = 'application/json';
    if (token) headers.Authorization = `Bearer ${token}`;
    try {
      return await executarFetch(`${urlBase}${PREFIXO_DA_API}${caminho}`, {
        method: metodo,
        headers,
        signal: controlador.signal,
        ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }),
      });
    } catch {
      if (controlador.signal.aborted) throw new ErroDaApi(0, CODIGOS_DO_APP.tempoEsgotado);
      throw new ErroDaApi(0, CODIGOS_DO_APP.semConexao);
    } finally {
      clearTimeout(temporizador);
    }
  }

  async function lerCorpo(resposta: Response): Promise<unknown> {
    try {
      return await resposta.json();
    } catch {
      return undefined;
    }
  }

  async function interpretar<T>(resposta: Response, schema: ZodType<T>): Promise<T> {
    const corpo = await lerCorpo(resposta);
    if (!resposta.ok) {
      const erro = RespostaDeErro.safeParse(corpo);
      if (erro.success) throw new ErroDaApi(resposta.status, erro.data.code, erro.data.error);
      throw new ErroDaApi(resposta.status, CODIGOS_DO_APP.respostaInvalida);
    }
    const envelope = envelopeDeSucesso(schema).safeParse(corpo);
    if (!envelope.success) throw new ErroDaApi(resposta.status, CODIGOS_DO_APP.respostaInvalida);
    return envelope.data.data as T;
  }

  async function encerrarSessao(): Promise<void> {
    tokenDeAcesso = null;
    await armazenamento.removerTokenDeRenovacao(perfil);
  }

  async function renovarAgora(): Promise<string> {
    try {
      const tokenDeRenovacao = await armazenamento.lerTokenDeRenovacao(perfil);
      if (!tokenDeRenovacao) throw new ErroDaApi(401, CODIGOS_DO_APP.sessaoEncerrada);
      const resposta = await enviar(
        CAMINHO_DA_RENOVACAO,
        'POST',
        { perfil, token_de_renovacao: tokenDeRenovacao },
        null,
      );
      const corpo = await lerCorpo(resposta);
      const tokens = resposta.ok ? EnvelopeDosTokens.safeParse(corpo) : null;
      if (!tokens?.success || tokens.data.data.perfil !== perfil) {
        throw new ErroDaApi(401, CODIGOS_DO_APP.sessaoEncerrada);
      }
      await armazenamento.salvarTokenDeRenovacao(perfil, tokens.data.data.token_de_renovacao);
      tokenDeAcesso = tokens.data.data.token_de_acesso;
      return tokenDeAcesso;
    } catch (erro) {
      const semConexao =
        erro instanceof ErroDaApi &&
        (erro.code === CODIGOS_DO_APP.semConexao || erro.code === CODIGOS_DO_APP.tempoEsgotado);
      // Sem rede a sessão continua válida: só o servidor pode recusá-la.
      if (semConexao) throw erro;
      await encerrarSessao();
      aoEncerrarSessao(perfil);
      throw new ErroDaApi(401, CODIGOS_DO_APP.sessaoEncerrada);
    }
  }

  /** Uma única renovação por vez: as requisições que chegam durante ela esperam a mesma promessa. */
  function renovar(): Promise<string> {
    renovacaoEmAndamento ??= renovarAgora().finally(() => {
      renovacaoEmAndamento = null;
    });
    return renovacaoEmAndamento;
  }

  async function requisitar<T>(requisicao: Requisicao<T>): Promise<T> {
    const { caminho, schema, metodo = 'GET', corpo, autenticada = true } = requisicao;
    if (!autenticada) return interpretar(await enviar(caminho, metodo, corpo, null), schema);

    const tokenUsado = renovacaoEmAndamento
      ? await renovacaoEmAndamento
      : (tokenDeAcesso ?? (await renovar()));
    const resposta = await enviar(caminho, metodo, corpo, tokenUsado);
    if (resposta.status !== 401) return interpretar(resposta, schema);

    // Outra requisição pode ter renovado enquanto esta estava no ar.
    const tokenNovo =
      tokenDeAcesso && tokenDeAcesso !== tokenUsado ? tokenDeAcesso : await renovar();
    const repetida = await enviar(caminho, metodo, corpo, tokenNovo);
    return interpretar(repetida, schema);
  }

  return {
    perfil,
    requisitar,
    async iniciarSessao(tokens) {
      if (tokens.perfil !== perfil) {
        throw new Error(`Tokens de ${tokens.perfil} entregues ao cliente de ${perfil}.`);
      }
      tokenDeAcesso = tokens.token_de_acesso;
      await armazenamento.salvarTokenDeRenovacao(perfil, tokens.token_de_renovacao);
    },
    definirTokenDeAcesso(token) {
      tokenDeAcesso = token;
    },
    encerrarSessao,
  };
}
