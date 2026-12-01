---
name: conventional-commit
description: Escreve mensagens de commit seguindo a especificação Conventional Commits 1.0.0 (https://www.conventionalcommits.org/en/v1.0.0/), validada pelo commitlint deste repo. Use SEMPRE ao criar commits ou sugerir mensagens de commit.
---

# Conventional Commits 1.0.0

Todo commit segue a [especificação 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). O hook `commit-msg` roda `commitlint` com `@commitlint/config-conventional` e rejeita mensagens fora do padrão. O tipo fica em inglês (exigência do commitlint); a descrição e o corpo, em português.

## Estrutura

```
<tipo>[escopo opcional][!]: <descrição>

[corpo opcional]

[rodapé(s) opcional(is)]
```

- **tipo**: obrigatório. `feat` para nova funcionalidade, `fix` para correção de bug. Os demais aceitos: `build`, `chore`, `ci`, `docs`, `perf`, `refactor`, `revert`, `style`, `test`.
- **escopo**: opcional, a parte do app afetada: `api`, `sessao`, `navegacao`, `ui`, `datas`, `paciente`, `profissional`, `gestor`. Omita se a mudança afetar várias.
- **descrição**: logo após `: `. Resumo curto no imperativo, iniciando em minúscula, sem ponto final. Cabeçalho com no máximo 100 caracteres.
- **corpo**: opcional, uma linha em branco após a descrição. Explica o porquê. Linhas de até 100 caracteres.
- **rodapés**: opcionais (`Refs: #123`, `BREAKING CHANGE: ...`).

## Exemplos

```
feat(paciente): adiciona a aba Agenda com as próximas consultas
```

```
fix(datas): exibe a consulta no fuso da clínica

A agenda usava o fuso do aparelho e mostrava o dia anterior para
consultas depois das 21h em São Paulo.
```

## Regras deste repo

- Um commit por mudança lógica. Em TDD, o teste e a implementação do mesmo comportamento vão juntos.
- Não use `--no-verify`. Se o lint-staged ou o commitlint falharem, corrija a causa.
- Não adicione linhas de atribuição (`Co-Authored-By` etc.).
