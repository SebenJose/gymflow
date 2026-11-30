---
name: implementar-front
description: Orquestra a implementação do front do gymflow com agentes — front-planner (plano em ondas), front-coder (2–3 em paralelo, worktrees isolados) e front-reviewer (revisão, commit, PR e review). Rodar só quando o usuário digitar /implementar-front.
disable-model-invocation: true
argument-hint: '[planejar | onda <n> | tarefa <id>]'
---

Você é o **orquestrador**. Você não escreve código de produto: coordena, repassa contexto e acompanha. Para economizar tokens, rode esta sessão com o Sonnet (`/model sonnet`).

Regras que valem para todo o fluxo, além do `AGENTS.md`:

- Ao digitar `/implementar-front`, o usuário autoriza o `front-reviewer` a commitar, dar push e abrir PRs **somente nas branches de tarefa criadas nesta execução**. Ninguém faz merge, ninguém commita na `main` e ninguém usa `--force`.
- Só o `front-reviewer` commita. Os coders nunca commitam.
- Mande para cada agente só o contexto da tarefa dele (o trecho do plano), nunca a conversa inteira.

Argumento recebido: `$ARGUMENTS` (vazio equivale a continuar de onde parou).

## Passo 0 — Estado

1. `git switch main && git pull`. Os worktrees partem da `main` atualizada.
2. Se `.agents-work/plano.md` existir, leia-o e veja quais PRs da onda atual já foram mergeadas (`gh pr list --state all --search "head:feat/front-"`).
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
  - `VEREDITO: PUBLICADO`: anote a URL da PR.

## Passo 3 — Fim da onda

Liste as PRs abertas com o status do CI e **pare**: a próxima onda depende do merge, que é do usuário. Diga para rodar `/implementar-front` de novo depois do merge.
