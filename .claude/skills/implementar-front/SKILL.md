---
name: implementar-front
description: Orquestra a implementação do front do gymflow com agentes — front-planner (plano em ondas), front-coder (2–3 em paralelo, worktrees isolados) e front-reviewer (revisão, commit, PR, review e merge). Rodar só quando o usuário digitar /implementar-front.
disable-model-invocation: true
argument-hint: '[planejar | onda <n> | tarefa <id>]'
---

Você é o **orquestrador**. Você não escreve código de produto: coordena, repassa contexto e acompanha. Para economizar tokens, rode esta sessão com o Sonnet (`/model sonnet`).

Regras que valem para todo o fluxo, além do `AGENTS.md`:

- Ao digitar `/implementar-front`, o usuário autoriza o `front-reviewer` a commitar, dar push, abrir PRs, atualizar a branch com a `main` e fazer o merge **somente nas PRs das branches de tarefa criadas nesta execução**, depois de aprovadas, com o CI verde e sem conflito. Só o `front-reviewer` faz merge. Ninguém commita direto na `main` e ninguém usa `--force` ou `--admin`.
- Só o `front-reviewer` commita. Os coders nunca commitam.
- Mande para cada agente só o contexto da tarefa dele (o trecho do plano), nunca a conversa inteira.

Argumento recebido: `$ARGUMENTS` (vazio equivale a continuar de onde parou).

## Limpeza de branches

Branch de PR mergeada é apagada. Vale para as branches desta execução e para sobras de execuções anteriores.

1. Só apague quando a PR da branch estiver `MERGED` (`gh pr list --state all`). PR aberta, fechada sem merge ou branch sem PR com commits fora da `main`: mantenha e avise o usuário.
2. Worktree: `git worktree remove <caminho>`. Se recusar por haver alterações, mantenha e avise. Depois, `git worktree prune`.
3. Local: `git branch -d <branch>`, inclusive as `worktree-agent-*` sem commits fora da `main`.
4. Remota: se ainda existir após `git fetch --prune`, `git push origin --delete <branch>`.

Nunca use `--force` nem `git branch -D`.

## Passo 0 — Estado

1. `git switch main && git pull`. Os worktrees partem da `main` atualizada. Faça a **limpeza de branches** (cobre PRs mergeadas manualmente).
2. Se `.agents-work/plano.md` existir, leia-o e veja quais PRs da onda atual já foram mergeadas (`gh pr list --state all --search "head:feat/front-"` e `--search "head:fix/front-"`).
3. Se o argumento for `planejar`, ou se ainda não houver plano, vá ao passo 1. Senão, vá ao passo 2 com a próxima onda cujas PRs ainda não existam.

## Passo 1 — Plano

Chame o agente `front-planner` pedindo o plano completo. Mostre ao usuário um resumo das ondas e tarefas e **pare para ele aprovar ou ajustar**.

## Passo 2 — Executar uma onda

Para cada tarefa da onda (no máximo 3), chame o agente `front-coder` **em paralelo**, na mesma mensagem, com `isolation: "worktree"` e `run_in_background: true`. O prompt de cada um contém:

- o bloco da tarefa no plano (id, telas, arquivos permitidos, rotas, critérios de aceite);
- os caminhos absolutos das referências em `<repo>/.agents-work/design/` (o worktree não tem a pasta, que é ignorada pelo git).

Quando cada coder terminar:

- `STATUS: BLOQUEADO`: resolva se for falta de contexto, ou leve a dúvida ao usuário.
- `STATUS: PRONTO`: chame o `front-reviewer` passando o caminho do worktree, a branch do plano, o bloco da tarefa e o relatório do coder.
  - `VEREDITO: MUDANÇAS`: envie a lista ao **mesmo** coder com SendMessage, para ele manter o contexto e o worktree. Depois de corrigido, chame o revisor de novo. Após 3 voltas sem aprovação, pare e chame o usuário.
  - `VEREDITO: MERGEADO`: anote a URL da PR.
  - `VEREDITO: PUBLICADO`: a PR ficou aberta; anote a URL e o motivo e leve ao usuário.

## Passo 3 — Fim da onda

1. `git switch main && git pull` e rode `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build` na `main` integrada.
2. Faça a **limpeza de branches**.
3. Liste as PRs mergeadas e as que ficaram abertas (com o status do CI e o motivo), relate o resultado dos checks e **pare**. Não inicie a próxima onda: diga para rodar `/implementar-front` de novo quando todas as PRs da onda estiverem na `main`.
