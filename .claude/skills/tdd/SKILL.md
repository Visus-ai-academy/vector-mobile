---
name: tdd
description: Ciclo de TDD (red → green → refactor) com Vitest neste app Expo. Use ao implementar qualquer funcionalidade, correção de bug ou mudança de comportamento em src/lib, src/hooks ou nas regras usadas pelas telas.
---

# TDD

Todo código de produção com lógica nasce de um teste que falhou antes.

## Ciclo

1. **Red**: escreva um teste que descreve o próximo comportamento pequeno. Rode-o e **confirme que falha pelo motivo esperado** (não por erro de import ou de digitação).
2. **Green**: escreva o mínimo de código para o teste passar. Rode de novo.
3. **Refactor**: com os testes verdes, melhore nomes e remova duplicação. Rode os testes após cada mudança.

Para bugs: primeiro um teste que reproduz o bug com os dados do caso real, depois a correção. Cite o caso num comentário no teste (data e o que aconteceu).

## Comandos

```bash
pnpm test                                             # todos
pnpm exec vitest run __tests__/lib/api/cliente.test.ts   # um arquivo
pnpm test:watch                                       # modo watch
pnpm test:coverage                                    # cobertura de src/lib
```

## Convenções

- Testes em `__tests__/`, espelhando `src/` (`src/lib/api/cliente.ts` → `__tests__/lib/api/cliente.test.ts`). Antes de criar um arquivo novo, procure um existente do mesmo assunto.
- Importe `describe`, `it`, `expect`, `vi` de `vitest` (sem globals).
- O Vitest roda em Node: **não renderize componentes React Native**. Extraia a regra para uma função pura em `src/lib` e teste a função; a tela só a chama.
- Módulos nativos (`expo-secure-store`, `react-native-mmkv`, `expo-local-authentication`, `expo-crypto`, `@sentry/react-native`) têm versões em memória em `__tests__/setup.ts`. Módulo nativo novo usado em `src/lib` ganha mock lá.
- Rede, relógio e armazenamento entram como parâmetro (ex.: `fetch` e `armazenamento` no `criarClienteDaApi`, `agora: Date` em `hojeNaClinica`).
- Nome do teste descreve o comportamento: `it('falha da renovação encerra só a sessão daquele perfil')`.
- Fluxos de tela são cobertos pelo Maestro (`.maestro/`), não pelo Vitest.

## Ao terminar

Rode `pnpm test` e `pnpm typecheck` e informe o resultado real (inclusive falhas).
