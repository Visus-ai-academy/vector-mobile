/**
 * Atalho para abrir cada área sem login, só para navegar pela estrutura durante o desenvolvimento.
 * No build de produção o Metro troca `__DEV__` por `false` e o atalho some do bundle.
 */
export function modoDeDesenvolvimentoDisponivel(): boolean {
  return typeof __DEV__ !== 'undefined' && __DEV__ === true;
}

export function exigirModoDeDesenvolvimento(): void {
  if (!modoDeDesenvolvimentoDisponivel()) {
    throw new Error('O acesso sem login só existe em modo de desenvolvimento.');
  }
}
