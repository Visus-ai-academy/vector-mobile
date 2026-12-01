# Vector (aplicativo)

Aplicativo móvel do Vector para iOS e Android, com três áreas: **Paciente**, **Profissional** e **Gestor**. A área aberta depende do perfil com que a pessoa entrou. O backend fica no Vector, em `/api/app/v1/{identidade,paciente,profissional,gestor}`. Plano: `visus-vector-2.0/docs/PLANO_APP_VECTOR.md`.

Estado atual: fundação (estrutura, ferramentas, navegação, sessão e telas provisórias). Nenhuma funcionalidade de negócio.

## Requisitos

- Node na versão do `.nvmrc` (`nvm use`).
- pnpm na versão de `packageManager` do `package.json` (pelo Corepack: `corepack enable`). **npm e npx não funcionam neste repositório** (campo `devEngines`).
- Para rodar no aparelho: build de desenvolvimento do EAS (o app usa módulos nativos fora do Expo Go).
- Para os testes de tela: [Maestro](https://maestro.mobile.dev).

## Instalar e rodar

```bash
pnpm install
cp .env.example .env      # preencha EXPO_PUBLIC_API_URL, EXPO_PUBLIC_AMBIENTE e, se houver, o DSN do Sentry
pnpm start                # expo start
```

Sem as variáveis obrigatórias o app falha na abertura, com a mensagem dizendo qual falta.

## Scripts

| Script               | O que faz                                                    |
| -------------------- | ------------------------------------------------------------ |
| `pnpm start`         | `expo start`                                                 |
| `pnpm ios`, `android`| `expo start` abrindo no simulador ou emulador                |
| `pnpm lint`          | `biome lint .`                                               |
| `pnpm format`        | `biome format --write .`                                     |
| `pnpm check`         | `biome check --write .` (lint, formatação e imports)         |
| `pnpm check:ci`      | `biome ci .` (sem alterar arquivos, usado no CI)             |
| `pnpm typecheck`     | `tsc --noEmit`                                               |
| `pnpm test`          | `vitest run`                                                 |
| `pnpm test:watch`    | `vitest`                                                     |
| `pnpm test:coverage` | `vitest run --coverage`                                      |
| `pnpm e2e`           | `maestro test .maestro` (precisa do app instalado)           |
| `pnpm run doctor:expo` | `expo-doctor`                                              |

`pnpm doctor` (sem `run`) é um comando do próprio pnpm; use `pnpm run doctor:expo`.

## Estrutura

```
app/                      rotas do Expo Router
  _layout.tsx             providers: consultas, sessão, tema, Sentry, bloqueio
  index.tsx               redireciona conforme a sessão
  (entrada)/              escolha do perfil e formulários provisórios
  (paciente)/             abas: Início, Agenda, Documentos, Tratamentos, Conta
  (profissional)/         abas: Hoje, Agenda, Pendências, Repasse
  (gestor)/               abas: Início, Agenda, Financeiro, Pacientes
src/
  components/ui/          componentes base (cva + tailwind-merge sobre @rn-primitives)
  components/shared/      TelaProvisoria, CabecalhoDoPerfil, EstadoVazio, EstadoDeErro
  lib/api/                cliente, contrato (schemas) e erros
  lib/sessao/             armazenamento, biometria e SessaoProvider
  lib/cache/              MMKV cifrado
  lib/datas/              datas no fuso da clínica
  lib/config/             ambiente e modo de desenvolvimento
  lib/validacao/          CPF, máscaras e formulários
  lib/observabilidade.ts  Sentry opcional e redação de dados pessoais
  hooks/                  bloqueio do app, proteção de tela, entrada
  types/
__tests__/                testes Vitest espelhando src/
.maestro/                 fluxos de tela
docs/                     decisões do projeto
```

## Regras

1. **Sessão por perfil:** tokens de cada perfil em chaves separadas; o de acesso só em memória, o de renovação no SecureStore.
2. **Cliente da API:** Bearer, tempo limite de 15 s, uma renovação por vez em caso de 401, logout só do perfil se a renovação falhar, toda resposta validada pelo schema.
3. **Datas:** sempre no fuso da clínica vindo da API; data civil sem conversão; nada de `toLocaleDateString` e similares.
4. **Proteção de tela:** captura bloqueada nas áreas do profissional e do gestor e na aba Documentos do paciente.
5. **Biometria:** pedida na abertura e depois de 5 minutos em segundo plano, com o PIN do sistema como alternativa.
6. **Telas provisórias:** só o título da aba, sem dados inventados; formulários validados com Zod e enviados às rotas do plano.
7. **Modo de desenvolvimento:** abre as áreas sem login apenas em `__DEV__`; não existe no build de produção.
