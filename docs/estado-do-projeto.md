# gymflow — o que foi feito e o que falta

Situação em 2026-12-03.

## Resumo

Tudo o que foi feito até agora está na `main`: não há PR aberta nem branch com trabalho pendente no GitHub (último merge: #110, em 2026-12-03). O que falta são 7 tarefas de API, o front correspondente a elas e às APIs que já entraram, os breadcrumbs e a verificação final.

O objetivo do projeto é o sistema completo, front e API, fiel ao protótipo `docs/design/gynflow.pen` (20 telas: landing, auth, aluno, instrutor, admin e estados). Este documento é a base para montar um plano de trabalho com 3 pessoas em paralelo: ele lista o que está pronto, o que falta, o que depende de quê e onde o trabalho simultâneo pode colidir.

Fora do escopo, por decisão do time: depoimento fictício na landing e nas telas de entrada, e as páginas de Termos, Privacidade e FAQ.

## Concluído

15 tarefas do roteiro já estão na `main`, das mais recentes para as mais antigas. Antes delas, o MVP inteiro (#21 a #82) e o README com as decisões além do escopo (#83).

| PRs       | Tarefa                                                                                                      | Camada      |
| --------- | ----------------------------------------------------------------------------------------------------------- | ----------- |
| #110      | P4a · unidades: CRUD do admin, unidade padrão, instrutor em uma ou mais unidades, seed com 2 unidades       | API         |
| #108      | P1 · dados pessoais (telefone, nascimento, CPF) e meta mensal de treinos do aluno                           | API         |
| #106      | Recuperar senha (`/esqueci-senha`, `/redefinir-senha`) e medidor de força da senha                          | Front       |
| #105      | F0-T2 · fotos de fundo no login e no cadastro (`AuthShell`)                                                 | Front       |
| #104      | F0-T1 · shell mobile (abas inferiores, cabeçalho, menu) e 403 com toast                                     | Front       |
| #102      | Landing refeita conforme o protótipo                                                                        | Front       |
| #99, #100 | F1 · Meus alunos (plano, último treino, frequência, filtros, paginação, exportar) e KPIs em Fichas do aluno | API + front |
| #97, #98  | P11 · avaliações físicas e "Próxima reavaliação"                                                            | API + front |
| #95, #96  | P10 · planos: status rascunho, benefícios, "Mais popular"                                                   | API + front |
| #93, #94  | P9 · sessão de treino (iniciar, pausar, finalizar, duração)                                                 | API + front |
| #91, #92  | P8a · séries por exercício e nota do aluno                                                                  | API + front |
| #89, #90  | P7 · ficha completa (foco, objetivo, frequência, reordenar)                                                 | API + front |
| #87, #88  | P3 · cancelar reserva até 2 h antes                                                                         | API + front |
| #85       | P2 · recuperar senha por e-mail (Mailpit) e encerrar sessões ao redefinir                                   | API         |
| #84       | F0-T0 · `PageHeader` e títulos de 24 px                                                                     | Front       |

A P1 e a P4a entraram só na API: as telas que usam esses dados estão em "Falta fazer no front".

## Em andamento

Nada está em andamento no GitHub: zero PRs abertas e nenhuma branch além da `main`. Trabalho guardado só na máquina de alguém não aparece aqui; cada pessoa deve confirmar que não tem nada local antes do plano.

O `docs/pendencias.md` está um passo atrás: a seção 2 dele ainda lista a P1 e a P4a como branches sem PR, mas as duas já entraram (#108 e #110). Atualizar o arquivo é a primeira tarefa do plano.

## Falta fazer na API

São 7 tarefas, e 4 delas podem começar hoje: com a P1 e a P4a na `main`, P5, P12, P6a e P14 não esperam mais nada. Cada uma é uma PR com migration própria, gerada num banco temporário e conferida com um segundo generate ("No changes").

| Tarefa                                                           | Branch                        | Depende de                       | Pode começar?   | Módulos que mexe                            |
| ---------------------------------------------------------------- | ----------------------------- | -------------------------------- | --------------- | ------------------------------------------- |
| P5 · aulas por unidade, com sala                                 | `feat/api-aulas-unidade-sala` | P4a ✓                            | Sim             | `classes`, `units`                          |
| P12 · foto de perfil                                             | `feat/api-foto-perfil`        | P1 ✓                             | Sim             | `users`                                     |
| P6a · matrícula na unidade e busca por CPF                       | `feat/api-matricula-unidade`  | P4a ✓, P1 ✓                      | Sim             | `subscriptions`, `users`                    |
| P14 · busca global ⌘K                                            | `feat/api-busca-global`       | P1 ✓, P4a ✓                      | Sim             | módulo novo; lê `users`, `classes`, `plans` |
| P6b · aluno troca e cancela o plano (vale no próximo vencimento) | `feat/api-troca-cancelamento` | P6a, P10 ✓                       | Depois da P6a   | `subscriptions`, `plans`                    |
| P15 · relatórios do admin (tendências, dicas, CSV)               | `feat/api-relatorios-admin`   | P5, P6a, P12                     | Depois das três | módulo novo; lê quase todos                 |
| P13 · notificações (sino)                                        | `feat/api-notificacoes`       | P5, P6b, P7 ✓, P8a ✓, P11 ✓, P12 | Última          | módulo novo; eventos em vários services     |

Decisões que já valem: CPF obrigatório para contratar plano; "Mais popular" é escolhido pelo admin; redefinir a senha encerra as sessões.

Perguntas em aberto, a decidir antes de começar a tarefa:

- **P12:** onde a foto fica guardada. O `AGENTS.md` proíbe SDK de serviço externo sem pedido explícito, então o caminho natural é disco/volume do Docker.
- **P13:** como o sino recebe as notificações (consulta periódica ou envio pelo servidor) e quais eventos geram notificação.
- **P15:** de onde vêm as "dicas" do relatório (regras fixas sobre os números ou texto cadastrado).

## Falta fazer no front

O front está atrás da API: P1 e P4a já têm endpoints e nenhuma tela usa esses dados ainda. Por isso 6 frentes do front podem começar hoje sem esperar nenhuma API nova. A tabela segue a numeração das telas do protótipo; "✓" marca API que já está na `main`.

| Tela (protótipo)              | Rota                     | O que falta                                                                          | API necessária | Pode começar? |
| ----------------------------- | ------------------------ | ------------------------------------------------------------------------------------ | -------------- | ------------- |
| Shell, todas as telas         | —                        | F0-T3 · breadcrumbs aninhados com o título da página                                 | —              | Sim           |
| 9. Perfil                     | `/perfil`                | Telefone, data de nascimento e unidade                                               | P1 ✓, P4a ✓    | Sim           |
| 9. Perfil                     | `/perfil`                | "Trocar foto"                                                                        | P12            | Depois da P12 |
| 8. Histórico                  | `/historico`             | KPIs, sequência atual, meta mensal ("Meta: 16 treinos/mês")                          | P1 ✓           | Sim           |
| 3. Início                     | `/inicio`                | Botões "Agendar aula" e "Começar treino"; progresso da meta ("12 treinos · meta 16") | P1 ✓           | Sim           |
| 11. Fichas do aluno           | `/instrutor/alunos/[id]` | Idade e objetivo no cartão, último treino por ficha, definir a meta mensal do aluno  | P1 ✓           | Sim           |
| 13. Visão geral               | `/admin`                 | Seletor de unidade                                                                   | P4a ✓          | Sim           |
| 13. Visão geral               | `/admin`                 | Tendências, dicas e CSV dos relatórios                                               | P15            | Depois da P15 |
| 7. Aulas coletivas (+ 7m)     | `/aulas`                 | Sala e unidade de cada aula                                                          | P5             | Depois da P5  |
| 16. Gestão de aulas           | `/equipe/aulas`          | Escolher unidade e sala ao criar aula                                                | P5             | Depois da P5  |
| 3. Início, 8. Histórico       | `/inicio`, `/historico`  | Sala nas próximas aulas e nas atividades recentes                                    | P5             | Depois da P5  |
| 15. Matrículas e mensalidades | `/admin/matriculas`      | Busca por nome ou CPF, matrícula na unidade, "Exportar CSV"                          | P6a            | Depois da P6a |
| 4. Planos (+ 4b)              | `/planos`                | Trocar de plano com confirmação e diferença proporcional; "Cancelar plano"           | P6b            | Depois da P6b |
| Shell, cabeçalho              | —                        | Busca global "Buscar… ⌘K"                                                            | P14            | Depois da P14 |
| Shell, cabeçalho              | —                        | Sino de notificações                                                                 | P13            | Última        |

As telas 5, 6, 10, 12, 14 e 17 a 19 já foram refeitas nas tarefas concluídas; ficam só para a conferência final com o protótipo.

Perguntas em aberto:

- **Gestão de unidades:** a API tem CRUD de unidades e unidades do instrutor, mas o protótipo não tem tela para isso. Decidir se entra em `/admin/usuarios` ou numa tela nova.
- **CPF no cadastro:** o CPF é obrigatório para contratar plano. Decidir se ele é pedido no Perfil ou no momento da contratação.

Toda tarefa de tela compara a captura do app com o PNG do protótipo, e a PR lista os desvios intencionais.

## Dependências e ondas

O caminho crítico é P6a → P6b → P13: a matrícula na unidade trava a troca de plano, e a troca de plano trava as notificações. Tudo da onda 1 pode rodar em paralelo.

```mermaid
flowchart TD
    main["Na main: P1 · P2 · P3 · P4a · P7 · P8a · P9 · P10 · P11 · F0-T0 a F0-T2 · landing · recuperar senha"]

    subgraph onda1["Onda 1 · começa já, em paralelo"]
        P5["P5 · aulas<br/>unidade e sala na aula<br/>front: Aulas e Gestão de aulas"]
        P6a["P6a · matrícula<br/>unidade e busca por CPF<br/>front: Matrículas e mensalidades"]
        P12["P12 · foto<br/>foto de perfil<br/>front: Perfil (Trocar foto)"]
        P14["P14 · busca ⌘K<br/>busca global<br/>front: cabeçalho do shell"]
        front["Front sem esperar API nova<br/>F0-T3 breadcrumbs · telas da P1 · seletor de unidade"]
    end

    subgraph onda2["Onda 2"]
        P6b["P6b · plano<br/>troca e cancelamento<br/>front: Planos"]
        P15["P15 · relatórios<br/>tendências, dicas, CSV<br/>front: Visão geral"]
    end

    subgraph onda3["Onda 3 · fecha o roteiro"]
        P13["P13 · notificações<br/>front: sino no shell"]
    end

    verif["Verificação final na main: 390 px, foco por teclado, Safari, e2e"]

    main --> onda1
    P6a --> P6b
    P5 --> P15
    P6a --> P15
    P12 --> P15
    P5 --> P13
    P6b --> P13
    P12 --> P13
    P13 --> verif
```

Cada tarefa de API é seguida pelo front da mesma funcionalidade, que pode ficar com a mesma pessoa ou com outra.

## Insumos para o plano de 3 pessoas

O risco principal é duas pessoas fazerem a mesma tarefa sem saber: aconteceu em 2026-12-03, com a F0-T2 feita em paralelo na #105 e na #106. O segundo risco são arquivos que várias tarefas tocam.

**Pontos de conflito conhecidos**

| Onde                                       | Quem mexe                                   | Como evitar                                                                                |
| ------------------------------------------ | ------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Migrations (`api/src/database/migrations`) | toda tarefa de API                          | Quem entra depois renumera a migration ao atualizar com a `main` (já feito na P1 e na P4a) |
| Seed da API (`api/src/database/seeds`)     | P1 e P4a mexeram; P5, P6a e P12 devem mexer | O segundo a entrar atualiza com a `main` e confere o `seed.e2e-spec.ts`                    |
| Módulo `users`                             | P12, P6a (busca por CPF), P14               | Não rodar P12 e P6a ao mesmo tempo em pessoas diferentes, ou combinar os arquivos antes    |
| Módulo `subscriptions`                     | P6a e depois P6b                            | A mesma pessoa faz as duas, em sequência                                                   |
| Cabeçalho do shell (`components/layout`)   | F0-T3, busca ⌘K, sino                       | A mesma pessoa, ou uma de cada vez                                                         |
| Tela de Perfil                             | front da P1 e front da P12                  | A mesma pessoa                                                                             |
| `docs/pendencias.md`                       | todo mundo                                  | Não editar em cada PR (as linhas da tabela conflitam); uma PR de docs depois de cada leva  |

**Sugestão de partida para as trilhas** (para ajustar no plano):

| Trilha                             | Começa com                                                       | Segue com                                                                                                      |
| ---------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| A · aulas e unidades               | P5 (API)                                                         | Front de Aulas, Gestão de aulas e sala no Início/Histórico; seletor de unidade em `/admin`; gestão de unidades |
| B · matrícula e plano              | P6a (API)                                                        | Front de Matrículas; P6b (API) e front de Planos; P15 quando P5 e P12 estiverem prontas                        |
| C · perfil, shell e dados pessoais | Front da P1 (Perfil, Histórico, Início, Fichas do aluno) e F0-T3 | P12 (API + front); P14 (API + front)                                                                           |

A P13 (notificações) depende das três trilhas e fica para o fim, com quem terminar primeiro.

**Regras de coordenação**

1. Antes de começar uma tarefa, marque-a como sua: abra uma PR em rascunho ou avise no canal do time. Antes de pegar, confira `gh pr list` e as branches remotas.
2. Uma PR para a API e outra para o front em cada tarefa; a PR do front diz "Depende da #N".
3. Atualize a branch com a `main` antes do merge e mergeie só com o CI verde.
4. Siga o `AGENTS.md`: branch por assunto, Conventional Commits em português, nada direto na `main`, sem assinatura de IA.

## Definição de pronto e verificação final

Cada PR só está pronta quando isto passa na raiz:

```bash
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Tarefa que muda API ou fluxo de dados também roda `pnpm --filter @gymflow/api test:e2e` (com `pnpm db:up`) e traz e2e do caminho feliz e dos erros 400/401/403/404/409. Regra de negócio nova tem teste unitário; tela nova é comparada com o PNG do protótipo.

Quando tudo tiver entrado, falta a verificação final na `main`:

- [ ] Todas as telas em 390 px sem rolagem horizontal
- [ ] Foco visível por teclado em todas as telas
- [ ] Cookie `Secure` no Safari com o compose (limitação já documentada)
- [ ] Definição de pronto completa e e2e na `main` final
- [ ] `docs/pendencias.md` atualizado com tudo o que entrou
