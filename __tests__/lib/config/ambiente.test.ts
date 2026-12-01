import { describe, expect, it } from 'vitest';

import { validarAmbiente } from '@/lib/config/ambiente';

const COMPLETO = {
  EXPO_PUBLIC_API_URL: 'https://vector.teste/',
  EXPO_PUBLIC_SENTRY_DSN: '',
  EXPO_PUBLIC_AMBIENTE: 'desenvolvimento',
};

describe('validarAmbiente', () => {
  it('aceita a configuração completa e tira a barra final da URL', () => {
    expect(validarAmbiente(COMPLETO)).toEqual({
      urlDaApi: 'https://vector.teste',
      dsnDoSentry: null,
      ambiente: 'desenvolvimento',
    });
  });

  it('variável obrigatória ausente lança erro com o nome dela', () => {
    expect(() => validarAmbiente({ ...COMPLETO, EXPO_PUBLIC_API_URL: undefined })).toThrow(
      /EXPO_PUBLIC_API_URL/,
    );
  });

  it('ambiente fora da lista lança erro', () => {
    expect(() => validarAmbiente({ ...COMPLETO, EXPO_PUBLIC_AMBIENTE: 'staging' })).toThrow(
      /EXPO_PUBLIC_AMBIENTE/,
    );
  });
});
