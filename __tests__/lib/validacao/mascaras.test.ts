import { describe, expect, it } from 'vitest';

import { mascararCpf, mascararData } from '@/lib/validacao/mascaras';

describe('máscaras', () => {
  it.each([
    ['529', '529'],
    ['5299822', '529.982.2'],
    ['52998224725', '529.982.247-25'],
    ['529.982.247-2599', '529.982.247-25'],
  ])('CPF %s → %s', (entrada, esperado) => {
    expect(mascararCpf(entrada)).toBe(esperado);
  });

  it.each([
    ['18', '18'],
    ['1803', '18/03'],
    ['18031990', '18/03/1990'],
  ])('data %s → %s', (entrada, esperado) => {
    expect(mascararData(entrada)).toBe(esperado);
  });
});
