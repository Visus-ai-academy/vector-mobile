import * as Sentry from '@sentry/react-native';

import type { Ambiente } from '@/lib/config/ambiente';
import { cpfValido } from '@/lib/validacao/cpf';

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const CPF_FORMATADO = /(?<!\d)\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)/g;
const ONZE_DIGITOS = /(?<!\d)\d{11}(?!\d)/g;
const TELEFONE = /(?<![\d+])(?:\+?55\s?)?\(?\d{2}\)?\s?9?\d{4}[-\s]?\d{4}(?!\d)/g;

/** Troca CPF, telefone e e-mail por marcadores. Usado em todo evento antes de sair do aparelho. */
export function redigirDadosPessoais(texto: string): string {
  return texto
    .replace(EMAIL, '[email]')
    .replace(CPF_FORMATADO, '[cpf]')
    .replace(ONZE_DIGITOS, (numero) => (cpfValido(numero) ? '[cpf]' : '[telefone]'))
    .replace(TELEFONE, '[telefone]');
}

function redigirValor(valor: unknown, profundidade = 0): unknown {
  if (typeof valor === 'string') return redigirDadosPessoais(valor);
  if (profundidade > 8 || valor === null || typeof valor !== 'object') return valor;
  if (Array.isArray(valor)) return valor.map((item) => redigirValor(item, profundidade + 1));
  return Object.fromEntries(
    Object.entries(valor).map(([chave, item]) => [chave, redigirValor(item, profundidade + 1)]),
  );
}

/** Redige o evento inteiro e remove os dados do usuário. */
export function redigirEvento<T extends object>(evento: T): T {
  const { user: _usuario, ...resto } = evento as T & { user?: unknown };
  return redigirValor(resto) as T;
}

let ativo = false;

/** Liga o Sentry só quando há DSN. Sem DSN, nada sai do aparelho. */
export function iniciarObservabilidade(ambiente: Ambiente): boolean {
  if (!ambiente.dsnDoSentry) return false;
  Sentry.init({
    dsn: ambiente.dsnDoSentry,
    environment: ambiente.ambiente,
    sendDefaultPii: false,
    beforeSend: (evento) => redigirEvento(evento),
    beforeBreadcrumb: (registro) => redigirEvento(registro),
  });
  ativo = true;
  return true;
}

export function registrarErro(erro: unknown): void {
  if (ativo) Sentry.captureException(erro);
}
