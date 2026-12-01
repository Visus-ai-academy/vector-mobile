# Análise do `monorepo-template` para o `vector-app`

Data: 01/12/2026. Template analisado em `~/Development/Work/monorepo-template` (pnpm 12.18, Turborepo, Biome 2.6.6, Husky, commitlint, `.claude/`, GitHub Actions; apps `api` em NestJS e `web` em TanStack Start).

## Estrutura: monorepo ou repositório simples

**Decisão: repositório simples.** O plano (PLANO_APP_VECTOR §1) define repositório próprio que consome o pacote de contrato **gerado e publicado pelo Vector** (`packages/contrato` mora no Vector, não aqui). Com um único app, Turborepo e workspaces só acrescentam configuração. Gatilho para revisar: um segundo pacote de código nascer **neste** repositório (ex.: componentes compartilhados com outro app). Aí a estrutura vai para `apps/mobile/`.

## Tabela

| Item | Caminho no template | Decisão | Motivo |
|---|---|---|---|
| Gerenciador de pacotes | `package.json` (`packageManager`, `devEngines`) | Aproveitar como está | pnpm 12.18.0 com `devEngines` bloqueando npm. Mesmas versões no app |
| Versões de Node | `.nvmrc`, `engines` | Aproveitar como está | Node 26.13.1 no `.nvmrc`; o Expo 58 aceita `^24.3 \|\| ^26` |
| Regras de segurança do pnpm | `pnpm-workspace.yaml` (`minimumReleaseAge`, `trustPolicy`, `strictDepBuilds`, `engineStrict`, `saveExact`, `allowBuilds`) | Adaptar | O arquivo fica só com as configurações (sem `packages`). Acréscimos: `nodeLinker: hoisted` (o Metro e o NativeWind não resolvem dependências transitivas no layout isolado; no pnpm 12 essa opção não é lida do `.npmrc`); `allowBuilds: '@sentry/cli': false` (o binário vem pelos pacotes opcionais por plataforma); exceção pontual de `minimumReleaseAgeExclude` para o Expo 58.1.0, suas dependências e o `expo-crypto@58.0.9`, aprovada em 01/12/2026, a remover a partir de 03/12/2026 |
| `devEngines` × ferramentas do Expo | `package.json` | Adaptar | O `expo-doctor` chama `npm explain` por dentro, e o CLI do react-native-reusables chama `npx`; os dois são bloqueados. O script `doctor:expo` roda com `npm_config_force=true` só para o doctor; o bloqueio continua para todo o resto |
| Turborepo | `turbo.json` | Descartar | Um único app; os scripts rodam direto |
| Workspaces | `pnpm-workspace.yaml` (`packages`) | Descartar | Ver decisão de estrutura |
| Biome (base) | `packages/config/biome/biome.json` | Aproveitar como está | Copiado para o `biome.json` da raiz (não há `@repo/config`): 2 espaços, largura 100, LF, `quoteStyle: single`, `jsxQuoteStyle: double`, vírgula final, ponto e vírgula, regras recomendadas, organização de imports. O prompt pedia aspas duplas, mas manda valer o template onde ele definir outro valor |
| Biome (raiz) | `biome.json` | Adaptar | `vcs` com `.gitignore` e domínio `react` vindos do template; ignorados `node_modules`, `.expo`, `ios`, `android`, `dist`, `coverage`, `assets`, `expo-env.d.ts`, `nativewind-env.d.ts` e Markdown. Regras do template para o web aplicadas ao app: `useHookAtTopLevel`, `noTailwindRawColors`, `useTailwindSortedClasses` (nome atual da `useSortedClasses` no Biome 2.6; a regra não aceita opções e já cobre `className`). Ajustes do React Native: `noReactNativeRawText` com `Texto` e `Rotulo` em `skip`; `noUnknownAtRules` desligada só no `src/global.css` (diretivas `@tailwind` do Tailwind 3, exigido pelo NativeWind 4) |
| `useComponentExportOnlyModules` | `biome.json` (override do web) | Descartar | Equivalente ao react-refresh do Vite; o Fast Refresh do Metro não depende dela e o `SessaoProvider` exporta componente e hook juntos |
| `--error-on-warnings` no `check:ci` | `package.json` | Adaptar | O prompt fixa `check:ci` como `biome ci .`; o lint-staged mantém `--error-on-warnings` |
| tsconfig base | `packages/config/tsconfig/base.json` | Adaptar | Mantidos `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `forceConsistentCasingInFileNames`; acrescentado `exactOptionalPropertyTypes`. Base trocada para `expo/tsconfig.base` (módulo, JSX e libs do React Native) |
| tsconfig react/node | `packages/config/tsconfig/{react,node}.json` | Descartar | Feitos para Vite e Node; `lib: DOM` não se aplica ao app |
| commitlint | `commitlint.config.js` | Adaptar | Mesma configuração (`config-conventional`), renomeado para `.mjs`: o template usa ESM com `"type": "module"`, que quebraria `babel.config.js` e `metro.config.js` (CommonJS) |
| Husky | `.husky/pre-commit`, `.husky/commit-msg` | Aproveitar como está | `pnpm exec lint-staged` e `pnpm exec commitlint --edit "$1"`. O template não tem pre-push |
| lint-staged | `package.json` (`lint-staged`) | Aproveitar como está | Biome com `--write --error-on-warnings` nos arquivos alterados |
| EditorConfig | `.editorconfig` | Aproveitar como está | |
| `.gitignore` | `.gitignore` | Adaptar | Mesclado com o do Expo (`.expo`, `ios`, `android`, chaves de assinatura); mantidos `coverage`, `.env`, `.env.*`, `!.env.example`, `*.log` do template |
| CI | `.github/workflows/ci.yml` | Adaptar | Mesmas ações e versões (checkout v7, pnpm/action-setup v6, setup-node v7 com `.nvmrc` e cache do pnpm), `pnpm install --frozen-lockfile`, `check:ci`, `typecheck`, `test`. Sem cache do Turborepo e sem `build` (build EAS fica fora do CI por enquanto) |
| Testes ao lado do código | `CLAUDE.md`, skill `tdd` | Descartar | O prompt pede `__tests__/` espelhando `src/` |
| TDD | skill `tdd`, `CLAUDE.md` | Adaptar | Ciclo mantido; comandos, local dos testes, mocks nativos e "não renderizar componente nativo no Vitest" ajustados |
| Vitest sem globals | `CLAUDE.md` | Aproveitar como está | `describe`, `it`, `expect` importados de `vitest` |
| Nomes em português, pt-BR | `CLAUDE.md`, skills do web | Aproveitar como está | Coincide com o Vector |
| Versão exata das dependências | `saveExact`, `CLAUDE.md` | Adaptar | Exata para tudo, exceto o que o `expo install` grava com `~` (faixa do SDK, conferida pelo `expo-doctor`) |
| Tokens shadcn + `cn` (tailwind-merge) | `apps/web/src/styles.css`, `src/lib/cn.ts` | Adaptar | Mesmo formato de tema por variáveis CSS com `cn` e `cva`, via NativeWind. Arquivo `src/lib/utils.ts` |
| Base UI | `apps/web` | Descartar | Pedido em 01/12/2026, mas o `@base-ui/react` só roda na web (`react-dom`). No app, as primitivas headless vêm do `@rn-primitives` (decisão aprovada) |
| TanStack Form, Table, Router/Start, Kubb | `apps/web` | Descartar | A stack do app fixa React Hook Form, FlashList e Expo Router; o cliente da API é escrito à mão até o `@visus/contrato` |
| `.claude/settings.json` (plugins) | `.claude/settings.json` | Adaptar | Mantidos `typescript-lsp`, `security-guidance`, `claude-security`, `claude-md-management`, `context7` e o marketplace `ponytail` (mantido como no template, sem análise do conteúdo externo). Acrescentado `expo` (vem do create-expo-app). Removidos `playwright` e `frontend-design` (web) |
| Hook de lint por arquivo | `.claude/hooks/lint-edited-file.mjs` | Aproveitar como está | Já usa `pnpm exec biome` |
| Hook de typecheck | `.claude/hooks/typecheck.mjs` | Adaptar | `pnpm exec tsc --noEmit` no lugar do `turbo run typecheck` |
| Aviso de setup | `.claude/hooks/init-reminder.mjs` | Descartar | Específico do fluxo `/init-project` do template |
| Skill `init-project` | `.claude/skills/init-project/` | Descartar | Entrevista de setup do monorepo (NestJS, SSR, SEO); as decisões do app já estão no plano |
| Skill `new-package` | `.claude/skills/new-package/` | Descartar | Só faz sentido em monorepo |
| Skill `add-dependency` | `.claude/skills/add-dependency/` | Adaptar | Mesmo processo e mesmos limites (7 dias, `allowBuilds`, quando perguntar); `expo install` para nativos, tabela da stack do app, sem `--filter` |
| Skill `conventional-commit` | `.claude/skills/conventional-commit/` | Adaptar | Escopos trocados para as partes do app; regra de não usar `Co-Authored-By` mantida |
| Skill `find-skills` | `.claude/skills/find-skills/` | Descartar | Genérica (não é do projeto) e depende de `npx`, bloqueado pelo `devEngines` |
| Skills do `apps/api` | `apps/api/.claude/skills/` | Descartar | NestJS e arquitetura de backend; o backend do app é o Vector |
| Skills do `apps/web` | `apps/web/.claude/skills/` | Descartar | `react-component` e `consume-api` dependem de TanStack Start e Kubb. `ui-design` tem regras de produto úteis (rótulos, dado pessoal mascarado, confirmação de ação destrutiva), mas o `sistema.md` e o `comportamento.md` são da web; candidata a versão própria do app quando o desenho do Vector existir |
| `CLAUDE.md` | `CLAUDE.md` | Adaptar | Estrutura e regras gerais mantidas; comandos sem Turborepo; acrescentadas a stack, as regras 1 a 7, a do contrato e a do texto da interface |
| `README.md` | `README.md` | Adaptar | Mesmo formato (requisitos, rodar, scripts, estrutura) para o app |
| Pacote `@repo/config` | `packages/config/` | Descartar | O conteúdo útil (tsconfig e Biome) entrou direto nos arquivos da raiz |
| `.env.example` por app | `apps/*/.env.example` | Aproveitar como está | Um `.env.example` na raiz do app, sem valores reais |
