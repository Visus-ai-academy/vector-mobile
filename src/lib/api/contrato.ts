/**
 * ÚNICA porta de entrada dos schemas da API no app.
 *
 * Quando o pacote compartilhado `@visus/contrato` (gerado no Vector, em `packages/contrato`) for
 * publicado, este arquivo passa a apenas reexportá-lo (`export * from '@visus/contrato'`). Até lá,
 * ficam aqui só os schemas mínimos da sessão. Nenhum outro arquivo do app define schema de resposta
 * da API: telas e hooks importam daqui.
 */
import { z } from 'zod';

export const Perfil = z.enum(['paciente', 'profissional', 'gestor']);
export type Perfil = z.infer<typeof Perfil>;
export const PERFIS = Perfil.options;

/** Tokens emitidos pelas rotas de identidade. Um perfil por vez (PLANO_APP_VECTOR §6.2). */
export const TokensDaSessao = z.object({
  perfil: Perfil,
  token_de_acesso: z.string().min(1),
  token_de_renovacao: z.string().min(1),
  acesso_expira_em: z.iso.datetime({ offset: true }),
});
export type TokensDaSessao = z.infer<typeof TokensDaSessao>;

/**
 * Provisório: resposta de uma etapa intermediária da entrada (código do paciente, segundo fator do
 * profissional e do gestor). Substituído pelo schema real do `@visus/contrato`.
 */
export const DesafioDeEntrada = z.object({
  desafio: z.string().min(1),
});
export type DesafioDeEntrada = z.infer<typeof DesafioDeEntrada>;

export const RespostaDaEntrada = z.union([TokensDaSessao, DesafioDeEntrada]);
export type RespostaDaEntrada = z.infer<typeof RespostaDaEntrada>;

/** Erro no envelope do Vector (`lib/apiResponse.ts`); as rotas do app sempre trazem `code`. */
export const RespostaDeErro = z.object({
  ok: z.literal(false),
  error: z.string(),
  code: z.string().min(1),
});
export type RespostaDeErro = z.infer<typeof RespostaDeErro>;

/** Envelope de sucesso do Vector: `{ ok: true, data }`. */
export function envelopeDeSucesso<T extends z.ZodType>(dados: T) {
  return z.object({ ok: z.literal(true), data: dados });
}
