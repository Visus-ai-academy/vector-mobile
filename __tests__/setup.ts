// Módulos nativos não rodam no Node: aqui ficam as versões em memória usadas por todos os testes.
import { randomBytes } from 'node:crypto';

import { beforeEach, vi } from 'vitest';

const cofre = new Map<string, string>();
const caches = new Map<string, Map<string, string>>();

Object.assign(globalThis, { __DEV__: true });

vi.mock('expo-secure-store', () => ({
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
  getItemAsync: vi.fn(async (chave: string) => cofre.get(chave) ?? null),
  setItemAsync: vi.fn(async (chave: string, valor: string) => {
    cofre.set(chave, valor);
  }),
  deleteItemAsync: vi.fn(async (chave: string) => {
    cofre.delete(chave);
  }),
}));

vi.mock('react-native-mmkv', () => ({
  createMMKV: vi.fn((configuracao: { id: string; encryptionKey?: string }) => {
    const dados = caches.get(configuracao.id) ?? new Map<string, string>();
    caches.set(configuracao.id, dados);
    return {
      id: configuracao.id,
      encryptionKey: configuracao.encryptionKey,
      set: (chave: string, valor: string) => dados.set(chave, valor),
      getString: (chave: string) => dados.get(chave),
      clearAll: () => dados.clear(),
    };
  }),
}));

vi.mock('expo-crypto', () => ({
  getRandomBytes: (tamanho: number) => new Uint8Array(randomBytes(tamanho)),
}));

vi.mock('expo-local-authentication', () => ({
  SecurityLevel: { NONE: 0, SECRET: 1, BIOMETRIC_WEAK: 2, BIOMETRIC_STRONG: 3 },
  getEnrolledLevelAsync: vi.fn(async () => 3),
  authenticateAsync: vi.fn(async () => ({ success: true })),
}));

vi.mock('@sentry/react-native', () => ({
  init: vi.fn(),
  captureException: vi.fn(),
}));

beforeEach(() => {
  cofre.clear();
  caches.clear();
  Object.assign(globalThis, { __DEV__: true });
});
