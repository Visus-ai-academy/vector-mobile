import { z } from 'zod';

import { cpfValido, somenteDigitos } from '@/lib/validacao/cpf';

function dataCivilDe(dataDigitada: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataDigitada);
  if (!partes) return null;
  const [, dia, mes, ano] = partes.map(Number) as [number, number, number, number];
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  if (mes < 1 || mes > 12 || dia < 1 || dia > diasNoMes || ano < 1900) return null;
  return `${partes[3]}-${partes[2]}-${partes[1]}`;
}

/** Formulário provisório de entrada do paciente. */
export const FormularioDoPaciente = z
  .object({
    cpf: z.string().refine(cpfValido, 'CPF inválido.'),
    dataDeNascimento: z
      .string()
      .refine((valor) => dataCivilDe(valor) !== null, 'Data inválida. Use DD/MM/AAAA.'),
  })
  .transform(({ cpf, dataDeNascimento }) => ({
    cpf: somenteDigitos(cpf),
    dataDeNascimento: dataCivilDe(dataDeNascimento) ?? '',
  }));
export type CamposDoPaciente = z.input<typeof FormularioDoPaciente>;
export type DadosDoPaciente = z.output<typeof FormularioDoPaciente>;

/** Formulário provisório de entrada do profissional e do gestor. */
export const FormularioDeCredenciais = z.object({
  email: z.email('E-mail inválido.'),
  senha: z.string().min(1, 'Informe a senha.'),
});
export type CamposDeCredenciais = z.infer<typeof FormularioDeCredenciais>;
