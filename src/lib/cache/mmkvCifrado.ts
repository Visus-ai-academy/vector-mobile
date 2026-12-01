import { getRandomBytes } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { createMMKV, type MMKV } from 'react-native-mmkv';

import type { Perfil } from '@/lib/api/contrato';

const CHAVE_DA_CRIPTOGRAFIA = 'vector.cache.chave';
const OPCOES: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

async function chaveDaCriptografia(): Promise<string> {
  const existente = await SecureStore.getItemAsync(CHAVE_DA_CRIPTOGRAFIA, OPCOES);
  if (existente) return existente;
  const nova = Array.from(getRandomBytes(16), (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  );
  await SecureStore.setItemAsync(CHAVE_DA_CRIPTOGRAFIA, nova, OPCOES);
  return nova;
}

/**
 * Cache em disco cifrado com AES-256; a chave fica no SecureStore. Um cache por perfil.
 * O gestor não guarda nada em disco (PLANO_APP_VECTOR §8.2).
 */
export async function abrirCacheCifrado(perfil: Perfil): Promise<MMKV> {
  if (perfil === 'gestor') {
    throw new Error('O perfil gestor não guarda cache em disco.');
  }
  return createMMKV({
    id: `vector.cache.${perfil}`,
    encryptionKey: await chaveDaCriptografia(),
    encryptionType: 'AES-256',
  });
}

export async function apagarCache(perfil: Perfil): Promise<void> {
  if (perfil === 'gestor') return;
  (await abrirCacheCifrado(perfil)).clearAll();
}
