---
name: add-dependency
description: Decide se uma biblioteca é necessária, qual escolher e como instalá-la neste app Expo. Use SEMPRE antes de adicionar, trocar ou remover qualquer dependência, inclusive quando outra skill pedir uma.
---

# Escolher e instalar dependências

Você decide **quando**, **qual** e **como** instalar bibliotecas, seguindo este processo. Peça confirmação só nos casos da seção "Quando perguntar antes".

## 1. Precisa mesmo de uma lib?

Instale só se pelo menos uma destas condições for verdadeira:

- O problema é complexo ou sensível o bastante para que código próprio seja um risco: criptografia, datas e fusos, autenticação, acessibilidade de componentes complexos.
- A lib já é padrão da stack para esse problema (tabela abaixo).
- Escrever à mão levaria mais de ~50 linhas de código não trivial que a lib resolve de forma testada.

Prefira módulos oficiais do Expo (`expo-*`) a bibliotecas de terceiros quando existirem.

## 2. Primeiro a stack existente

Não introduza uma segunda lib para o mesmo papel. Escolhas já feitas (ver `CLAUDE.md`):

| Papel                  | Escolha                                                  |
| ---------------------- | -------------------------------------------------------- |
| Navegação              | Expo Router                                              |
| Dados do servidor      | TanStack Query v5 + `src/lib/api/cliente.ts`             |
| Validação              | Zod 4 (schemas da API só em `src/lib/api/contrato.ts`)   |
| Formulários            | React Hook Form + `@hookform/resolvers/zod`              |
| Estilo e tema          | NativeWind 4 (Tailwind 3) + tokens em `src/global.css`   |
| Componentes headless   | `@rn-primitives/*`, estilizados em `src/components/ui`   |
| Variantes e classes    | `class-variance-authority` + `cn` (tailwind-merge)       |
| Ícones                 | `lucide-react-native`                                    |
| Listas                 | `@shopify/flash-list`                                    |
| Tokens e segredos      | `expo-secure-store`                                      |
| Cache em disco         | `react-native-mmkv` cifrado (`src/lib/cache`)            |
| Datas                  | `date-fns` + `date-fns-tz` (`src/lib/datas`)             |
| Erros                  | `@sentry/react-native` (`src/lib/observabilidade.ts`)    |
| Testes                 | Vitest (lógica) e Maestro (fluxos de tela)               |

## 3. Avaliar candidatos

Compare de 1 a 3 candidatos com dados reais (rode fora da pasta do app, porque o `devEngines` bloqueia o npm aqui):

```bash
pnpm view <pacote> version deprecated license repository.url time.modified peerDependencies
```

Critérios eliminatórios: `deprecated` ou repositório arquivado; sem release há mais de 18 meses; licença fora de MIT, Apache-2.0, BSD-2/3-Clause, ISC, 0BSD ou MPL-2.0; sem suporte à Nova Arquitetura do React Native; incompatível com o SDK do Expo em uso; vulnerabilidade sem correção; nome parecido com um pacote popular (typosquatting).

Desempate: integração com Expo e a stack; tipos TypeScript nativos; manutenção ativa; menos dependências transitivas; bundle pequeno.

## 4. Instalar

```bash
pnpm expo install <pacote>          # SEMPRE para pacote com código nativo ou listado no SDK
pnpm add <pacote>                   # só JavaScript puro, fora do SDK (versão exata, pelo saveExact)
pnpm add -D <pacote>                # ferramenta de build, teste ou lint
```

- Toda dependência nativa entra com `expo install`, nunca com `pnpm add` puro: ele escolhe a versão compatível com o SDK. O `~` que o `expo install` grava fica; o resto é versão exata.
- Só entram versões publicadas há **pelo menos 7 dias** (`minimumReleaseAge` em `pnpm-workspace.yaml`). Se o `expo install` pedir uma versão mais nova, tente com `EXPO_OFFLINE=1` (usa a tabela do SDK instalado). **Nunca** acrescente entradas em `minimumReleaseAgeExclude` nem afrouxe as regras sem perguntar.
- `ERR_PNPM_TRUST_DOWNGRADE` é sinal de alerta (possível conta comprometida): pare e avise.
- Scripts de instalação ficam bloqueados (`strictDepBuilds`). Negar (`'<pacote>': false` em `allowBuilds`) você pode quando o pacote funciona sem o script. Liberar (`true`) só perguntando.
- Pacote nativo novo exige novo build de desenvolvimento (`eas build --profile development`); o Expo Go não serve.
- Ferramentas que usam `npx` por dentro falham por causa do `devEngines`; use `pnpm dlx` ou o equivalente.

## 5. Validar e registrar

1. Se a lib entra em `src/lib`, escreva um teste que a use no caso real (skill `tdd`) e, se for nativa, o mock em `__tests__/setup.ts`.
2. Rode `pnpm run doctor:expo`, `pnpm check:ci`, `pnpm typecheck` e `pnpm test`.
3. Lib que define papel novo na stack ganha linha na tabela do `CLAUDE.md`.
4. Variável de ambiente nova vai para `.env.example` e para `src/lib/config/ambiente.ts`.
5. No resumo, liste cada lib com a versão e por que ela e não as alternativas.

## Quando perguntar antes

- **Substitui** algo da tabela acima.
- Exige **conta, chave de API ou serviço pago**.
- Licença fora da lista.
- Precisa de **script de instalação liberado**.
- Só existe em versão com menos de 7 dias, ou dispara `ERR_PNPM_TRUST_DOWNGRADE`.

Nesses casos, apresente os candidatos com os dados do passo 3 e uma recomendação, e espere a resposta.
