import * as SecureStore from 'expo-secure-store';

import { PERFIS, type Perfil } from '@/lib/api/contrato';

/**
 * Tokens de renovação por perfil, cada um numa chave própria do Keychain/Keystore.
 * O token de acesso nunca vem para cá: fica só em memória, no cliente da API.
 */
export interface ArmazenamentoDaSessao {
  salvarTokenDeRenovacao(perfil: Perfil, token: string): Promise<void>;
  lerTokenDeRenovacao(perfil: Perfil): Promise<string | null>;
  removerTokenDeRenovacao(perfil: Perfil): Promise<void>;
}

const OPCOES: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

const CHAVE_DO_PERFIL_ATIVO = 'vector.sessao.perfil_ativo';

export function chaveDoTokenDeRenovacao(perfil: Perfil): string {
  return `vector.sessao.${perfil}.renovacao`;
}

export const armazenamentoDaSessao: ArmazenamentoDaSessao = {
  async salvarTokenDeRenovacao(perfil, token) {
    await SecureStore.setItemAsync(chaveDoTokenDeRenovacao(perfil), token, OPCOES);
  },
  async lerTokenDeRenovacao(perfil) {
    return SecureStore.getItemAsync(chaveDoTokenDeRenovacao(perfil), OPCOES);
  },
  async removerTokenDeRenovacao(perfil) {
    await SecureStore.deleteItemAsync(chaveDoTokenDeRenovacao(perfil), OPCOES);
  },
};

/** Perfis com token de renovação guardado neste aparelho. */
export async function perfisComSessaoNoAparelho(): Promise<Perfil[]> {
  const encontrados = await Promise.all(
    PERFIS.map(async (perfil) =>
      (await armazenamentoDaSessao.lerTokenDeRenovacao(perfil)) ? perfil : null,
    ),
  );
  return encontrados.filter((perfil): perfil is Perfil => perfil !== null);
}

export async function salvarPerfilAtivo(perfil: Perfil | null): Promise<void> {
  if (perfil) await SecureStore.setItemAsync(CHAVE_DO_PERFIL_ATIVO, perfil, OPCOES);
  else await SecureStore.deleteItemAsync(CHAVE_DO_PERFIL_ATIVO, OPCOES);
}

export async function lerPerfilAtivo(): Promise<Perfil | null> {
  const valor = await SecureStore.getItemAsync(CHAVE_DO_PERFIL_ATIVO, OPCOES);
  return PERFIS.find((perfil) => perfil === valor) ?? null;
}
