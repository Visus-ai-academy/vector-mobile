import { formatInTimeZone } from 'date-fns-tz';

/**
 * Datas sempre no fuso da clínica, que vem da API. Nunca no fuso do aparelho: é proibido usar
 * `toLocaleDateString`, `toLocaleTimeString` ou `new Date(texto).getDate()` para exibir data.
 */

const DATA_CIVIL = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Instante (ISO com fuso, ex.: `2026-03-18T02:30:00Z`) exibido no fuso da clínica. */
export function formatarInstante(
  instante: string | Date,
  fusoDaClinica: string,
  padrao = 'dd/MM/yyyy HH:mm',
): string {
  return formatInTimeZone(instante, fusoDaClinica, padrao);
}

/**
 * Data civil (`AAAA-MM-DD`, ex.: data de nascimento, dia da consulta) exibida sem passar por
 * `Date`: não existe fuso a converter, então o dia nunca muda.
 */
export function formatarDataCivil(dataCivil: string): string {
  const partes = DATA_CIVIL.exec(dataCivil);
  if (!partes) throw new Error(`Data civil fora do formato AAAA-MM-DD: "${dataCivil}".`);
  const [, ano, mes, dia] = partes;
  return `${dia}/${mes}/${ano}`;
}

/** O dia de hoje (`AAAA-MM-DD`) no fuso da clínica. */
export function hojeNaClinica(fusoDaClinica: string, agora: Date = new Date()): string {
  return formatInTimeZone(agora, fusoDaClinica, 'yyyy-MM-dd');
}
