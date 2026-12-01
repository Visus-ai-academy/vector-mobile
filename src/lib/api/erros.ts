/** Códigos gerados pelo próprio app, quando a resposta da API não chega ou não é válida. */
export const CODIGOS_DO_APP = {
  semConexao: 'sem_conexao',
  tempoEsgotado: 'tempo_esgotado',
  respostaInvalida: 'resposta_invalida',
  sessaoEncerrada: 'sessao_encerrada',
} as const;

const MENSAGENS_DO_APP: Record<string, string> = {
  [CODIGOS_DO_APP.semConexao]:
    'Não foi possível conectar ao servidor. Verifique a conexão e tente novamente.',
  [CODIGOS_DO_APP.tempoEsgotado]: 'O servidor demorou a responder. Tente novamente.',
  [CODIGOS_DO_APP.respostaInvalida]: 'Resposta inesperada do servidor. Tente novamente mais tarde.',
  [CODIGOS_DO_APP.sessaoEncerrada]: 'Sessão encerrada. Entre novamente.',
};

export class ErroDaApi extends Error {
  readonly status: number;
  readonly code: string;
  readonly mensagem: string;

  constructor(status: number, code: string, mensagem?: string) {
    const texto = mensagem ?? MENSAGENS_DO_APP[code] ?? 'Não foi possível concluir a operação.';
    super(texto);
    this.name = 'ErroDaApi';
    this.status = status;
    this.code = code;
    this.mensagem = texto;
  }
}

/** Texto para mostrar na tela, qualquer que seja o erro. Nunca expõe detalhe técnico. */
export function mensagemParaOUsuario(erro: unknown): string {
  if (erro instanceof ErroDaApi) return erro.mensagem;
  return 'Não foi possível concluir a operação. Tente novamente.';
}
