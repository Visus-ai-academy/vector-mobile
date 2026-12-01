import { describe, expect, it } from 'vitest';

import {
  exigirModoDeDesenvolvimento,
  modoDeDesenvolvimentoDisponivel,
} from '@/lib/config/modoDeDesenvolvimento';

describe('modo de desenvolvimento', () => {
  it('existe quando __DEV__ é verdadeiro', () => {
    expect(modoDeDesenvolvimentoDisponivel()).toBe(true);
  });

  it('não existe quando __DEV__ é falso (build de produção)', () => {
    Object.assign(globalThis, { __DEV__: false });
    expect(modoDeDesenvolvimentoDisponivel()).toBe(false);
    expect(() => exigirModoDeDesenvolvimento()).toThrow();
  });
});
