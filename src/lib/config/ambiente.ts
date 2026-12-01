import { z } from 'zod';

const NOMES_DOS_AMBIENTES = ['desenvolvimento', 'homologacao', 'producao'] as const;
export type NomeDoAmbiente = (typeof NOMES_DOS_AMBIENTES)[number];

const EsquemaDoAmbiente = z.object({
  EXPO_PUBLIC_API_URL: z.url({ error: 'precisa ser uma URL (ex.: https://vector.exemplo.com.br)' }),
  EXPO_PUBLIC_SENTRY_DSN: z.union([z.literal(''), z.url()]).optional(),
  EXPO_PUBLIC_AMBIENTE: z.enum(NOMES_DOS_AMBIENTES, {
    error: `precisa ser ${NOMES_DOS_AMBIENTES.join(', ')}`,
  }),
});

export interface Ambiente {
  urlDaApi: string;
  dsnDoSentry: string | null;
  ambiente: NomeDoAmbiente;
}

export function validarAmbiente(bruto: Record<string, string | undefined>): Ambiente {
  const resultado = EsquemaDoAmbiente.safeParse(bruto);
  if (!resultado.success) {
    const problemas = resultado.error.issues
      .map((problema) => {
        const nome = String(problema.path[0]);
        return bruto[nome] === undefined
          ? `${nome} ausente`
          : `${nome} inválida (${problema.message})`;
      })
      .join('; ');
    throw new Error(
      `Configuração do ambiente inválida: ${problemas}. Copie .env.example para .env e preencha.`,
    );
  }
  const dados = resultado.data;
  return {
    urlDaApi: dados.EXPO_PUBLIC_API_URL.replace(/\/+$/, ''),
    dsnDoSentry: dados.EXPO_PUBLIC_SENTRY_DSN || null,
    ambiente: dados.EXPO_PUBLIC_AMBIENTE,
  };
}

let ambienteEmCache: Ambiente | null = null;

/** Lê e valida as variáveis EXPO_PUBLIC_*. Falha na abertura do app se faltar alguma. */
export function lerAmbiente(): Ambiente {
  // O Expo só embute no bundle o acesso direto `process.env.NOME`; não troque por desestruturação.
  ambienteEmCache ??= validarAmbiente({
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN,
    EXPO_PUBLIC_AMBIENTE: process.env.EXPO_PUBLIC_AMBIENTE,
  });
  return ambienteEmCache;
}
