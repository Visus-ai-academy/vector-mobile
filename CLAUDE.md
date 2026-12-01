# CLAUDE.md

Aplicativo móvel do Vector (React Native + Expo), sistema de gestão clínica. Healthcare: LGPD e CFM se aplicam. Repositório simples (não monorepo), com as ferramentas do `monorepo-template`. Visão geral, setup e scripts no `README.md`; plano do produto em `visus-vector-2.0/docs/PLANO_APP_VECTOR.md`.

## Stack

| Camada            | Escolha                                                                   |
| ----------------- | ------------------------------------------------------------------------- |
| Base              | Expo SDK 58, Expo Router (rotas por pasta em `app/`)                      |
| Linguagem         | TypeScript `strict` + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes` |
| Lint e formatação | Biome (sem ESLint nem Prettier)                                           |
| Testes            | Vitest para lógica (`__tests__/`), Maestro para fluxos de tela (`.maestro/`) |
| Dados             | TanStack Query v5 + `src/lib/api/cliente.ts`                              |
| Validação         | Zod 4                                                                     |
| Formulários       | React Hook Form + `@hookform/resolvers/zod`                               |
| UI                | NativeWind 4 (Tailwind 3), tokens em `src/global.css`, componentes próprios em `src/components/ui` sobre `@rn-primitives`, variantes com `cva` e classes com `cn` (tailwind-merge) |
| Listas            | `@shopify/flash-list`                                                     |
| Sessão            | `expo-secure-store` + `expo-local-authentication`                         |
| Cache cifrado     | `react-native-mmkv` com chave no SecureStore (`expo-crypto` gera a chave) |
| Proteção de tela  | `expo-screen-capture`                                                     |
| Push              | `expo-notifications` (só configuração)                                    |
| Datas             | `date-fns` + `date-fns-tz`                                                |
| Erros             | `@sentry/react-native`, desligado sem `EXPO_PUBLIC_SENTRY_DSN`            |
| Build             | EAS (`development`, `preview`, `production`)                              |

## Comandos de verificação

Rode antes de dar qualquer tarefa por pronta e informe o resultado real:

```bash
pnpm check:ci           # biome ci .
pnpm typecheck          # tsc --noEmit
pnpm test               # vitest run
pnpm run doctor:expo    # expo-doctor (não confundir com `pnpm doctor`, que é do pnpm)
pnpm exec expo export --platform ios     # e --platform android: o bundle precisa fechar
```

## Regras do app

1. **Sessão por perfil.** Cada perfil (`paciente`, `profissional`, `gestor`) tem tokens próprios no SecureStore, em chaves separadas. Um perfil nunca lê nem renova o token de outro. O token de acesso fica só em memória (dentro do cliente do perfil); o de renovação, no SecureStore.
2. **Cliente da API** (`src/lib/api/cliente.ts`). Base em `EXPO_PUBLIC_API_URL` + `/api/app/v1`, header `Authorization: Bearer`, tempo limite de 15 s com `AbortController`, uma única renovação concorrente ao receber 401 (as outras requisições esperam a mesma), logout só daquele perfil se a renovação falhar. Toda resposta passa pelo schema antes de chegar à tela e todo erro vira `ErroDaApi { status, code, mensagem }`. Nunca registre token, CPF ou corpo de resposta em log.
3. **Datas.** Proibido `toLocaleDateString`, `toLocaleTimeString`, `new Date(texto).getDate()` e similares para exibir data. O fuso é sempre o da clínica, recebido da API: use `src/lib/datas/fusoDaClinica.ts`. Data civil (`AAAA-MM-DD`) é exibida sem conversão de fuso.
4. **Proteção de tela.** `usePreventScreenCapture` nos layouts `(profissional)` e `(gestor)`; `useProtecaoDeTelaEmFoco` na aba Documentos do paciente e em toda tela nova com ficha, documento ou financeiro.
5. **Biometria.** Pedida na abertura e depois de 5 minutos em segundo plano (AppState), enquanto houver sessão no aparelho. Sem biometria cadastrada, o sistema oferece o PIN do aparelho.
6. **Telas provisórias.** Aba sem conteúdo mostra só `TelaProvisoria` com o título. Não invente dados, listas de exemplo nem nomes de pacientes.
7. **Modo de desenvolvimento.** O atalho que abre as áreas sem login fica atrás de `__DEV__` **literal** na condição (o Metro troca por `false` e remove o bloco do build de produção) e de `modoDeDesenvolvimentoDisponivel()`. Nunca o exponha por outra via.

Também valem: o gestor não guarda nada em disco (`abrirCacheCifrado('gestor')` lança erro); push sem nome de paciente, dado clínico ou valor.

## Contrato

`src/lib/api/contrato.ts` é a **única** porta de entrada dos schemas da API. Quando o pacote `@visus/contrato` for publicado, o arquivo passa a apenas reexportá-lo. Nenhum outro arquivo importa Zod para definir schema de resposta da API (Zod para formulário fica em `src/lib/validacao`, para ambiente em `src/lib/config/ambiente.ts`). O Vector responde no envelope `{ ok, data, error, code }`; o cliente já desembrulha.

## Texto da interface

Português formal, com acentos corretos. Rótulos curtos e nominais ("Próxima consulta", não "Sua próxima consulta é"). Sem exclamação, sem emoji, sem gírias. **Nunca travessão (—) nem hífen solto ( - ) como pontuação**: use ponto, vírgula, dois-pontos ou parênteses. Vale para tela, mensagem de erro, aviso de push e documentação.

## Convenções

- Nomes de variáveis, funções e arquivos em português. Componentes em PascalCase (`TelaProvisoria.tsx`), módulos em camelCase (`fusoDaClinica.ts`).
- Alias `@/` aponta para `src/` (TypeScript e Vitest). Rotas ficam em `app/`; código que não é rota fica em `src/`.
- Cores só por tokens (`bg-primary`, `text-muted-foreground`); cor crua falha no lint (`noTailwindRawColors`). Cor nova vira variável em `:root` e `.dark:root` do `src/global.css` e entra no `tailwind.config.js`.
- Texto sempre dentro de `Texto` (ou `Rotulo`); o Biome acusa texto solto.
- Variáveis de ambiente novas: `.env.example` e `src/lib/config/ambiente.ts`, com acesso direto `process.env.NOME`.
- **TDD** na lógica: teste falhando primeiro (skill `tdd`). Testes em `__tests__/` espelhando `src/`; o Vitest não renderiza componente nativo.
- Dependências: sempre pela skill `add-dependency`. Nativas com `pnpm expo install`; nunca npm/npx.
- Commits em [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/), descrição em português (skill `conventional-commit`). Sem `Co-Authored-By` nem outra atribuição.
- Não edite `ios/`, `android/` (gerados pelo prebuild) nem `expo-env.d.ts`.

## Ferramentas do Claude Code neste repo

Em `.claude/settings.json`: plugins do template que se aplicam ao app (`typescript-lsp`, `security-guidance`, `claude-security`, `claude-md-management`, `context7`, `ponytail`) e o `expo`; hook do Biome no arquivo após cada edição e `tsc --noEmit` ao fim de cada turno. Skills: `add-dependency`, `conventional-commit`, `tdd`.
