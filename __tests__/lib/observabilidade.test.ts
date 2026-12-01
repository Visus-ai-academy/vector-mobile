import { describe, expect, it } from 'vitest';

import { redigirDadosPessoais, redigirEvento } from '@/lib/observabilidade';

describe('redigirDadosPessoais', () => {
  it.each([
    ['CPF 123.456.789-09 inválido', 'CPF [cpf] inválido'],
    ['cpf=12345678909', 'cpf=[cpf]'],
    ['Telefone (11) 98765-4321', 'Telefone [telefone]'],
    ['ligar +55 11 98765 4321', 'ligar [telefone]'],
    ['e-mail maria.silva@exemplo.com.br recusado', 'e-mail [email] recusado'],
  ])('%s', (entrada, esperado) => {
    expect(redigirDadosPessoais(entrada)).toBe(esperado);
  });

  it('redige o evento inteiro, inclusive objetos aninhados, e remove o usuário', () => {
    const evento = redigirEvento({
      message: 'Falha para 123.456.789-09',
      user: { email: 'a@b.com' },
      extra: { contato: ['a@b.com', { telefone: '11987654321' }] },
    });
    expect(evento).toEqual({
      message: 'Falha para [cpf]',
      extra: { contato: ['[email]', { telefone: '[telefone]' }] },
    });
  });
});
