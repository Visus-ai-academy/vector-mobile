import { describe, expect, it } from 'vitest';

import { cpfValido } from '@/lib/validacao/cpf';
import { FormularioDeCredenciais, FormularioDoPaciente } from '@/lib/validacao/entrada';

describe('cpfValido', () => {
  it.each(['529.982.247-25', '52998224725'])('aceita %s', (cpf) => {
    expect(cpfValido(cpf)).toBe(true);
  });

  it.each(['529.982.247-24', '111.111.111-11', '1234', ''])('recusa %s', (cpf) => {
    expect(cpfValido(cpf)).toBe(false);
  });
});

describe('formulários de entrada', () => {
  it('paciente: converte a data de nascimento para data civil', () => {
    const dados = FormularioDoPaciente.parse({
      cpf: '529.982.247-25',
      dataDeNascimento: '18/03/1990',
    });
    expect(dados).toEqual({ cpf: '52998224725', dataDeNascimento: '1990-03-18' });
  });

  it('paciente: recusa data impossível', () => {
    expect(
      FormularioDoPaciente.safeParse({ cpf: '529.982.247-25', dataDeNascimento: '31/02/1990' })
        .success,
    ).toBe(false);
  });

  it('credenciais: exige e-mail válido', () => {
    expect(FormularioDeCredenciais.safeParse({ email: 'nao-e-email', senha: 'x' }).success).toBe(
      false,
    );
  });
});
