# Pendências do gymflow

Situação em 2026-12-03. Objetivo: sistema completo (front e API), fiel ao protótipo em `docs/design/gynflow.pen`, incluindo as funcionalidades que o protótipo mostra.

Fora do escopo, por decisão: depoimento fictício na landing e páginas de Termos, Privacidade e FAQ.

## 1. Concluídas (PRs na `main`)

| PRs       | Tarefa                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| #84       | F0-T0 · `PageHeader` e títulos de 24 px                                                                     |
| #85       | P2 · recuperar senha por e-mail (Mailpit) e encerrar sessões ao redefinir                                   |
| #87, #88  | P3 · cancelar reserva até 2h antes                                                                          |
| #89, #90  | P7 · ficha completa (foco, objetivo, frequência, reordenar)                                                 |
| #91, #92  | P8a · séries por exercício e nota do aluno                                                                  |
| #93, #94  | P9 · sessão de treino (iniciar, pausar, finalizar, duração)                                                 |
| #95, #96  | P10 · planos: status rascunho, benefícios, "Mais popular"                                                   |
| #97, #98  | P11 · avaliações físicas (fichas do aluno e "Próxima reavaliação" em Meus treinos)                          |
| #99, #100 | F1 · Meus alunos (plano, último treino, frequência, filtros, paginação, exportar) e KPIs em Fichas do aluno |
| #102      | Landing refeita conforme o protótipo (sem a seção de perfis e sem destaque da agenda, por decisão)          |
| #104      | F0-T1 · shell mobile (abas inferiores, cabeçalho "‹ título", menu) e 403 com toast                          |
| #105      | F0-T2 · fotos de fundo no login e no cadastro (`AuthShell`)                                                 |
| #106      | Recuperar senha no front (`/esqueci-senha`, `/redefinir-senha`) e medidor de força da senha                 |

## 2. Começadas, com branch no GitHub (ainda sem PR)

Rebaseadas na `main` em 2026-12-03; lint, typecheck e testes unitários da API passam. As migrations foram renumeradas para depois das que já estão na `main`.

| Tarefa                                                        | Branch                    | Falta                                                             |
| ------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------- |
| P1 · dados pessoais (telefone, nascimento, CPF) e meta mensal | `feat/api-dados-pessoais` | testes e2e e a definição de pronto                                |
| P4a · unidades (multiunidade)                                 | `feat/api-unidades`       | conferir a migration num banco temporário, e2e e seed de unidades |

As duas mexem no seed: a segunda a entrar precisa ser atualizada com a `main`.

## 3. API — ainda não começadas

Cada PR tem uma migration própria, gerada num banco temporário e conferida com um segundo generate ("No changes").

| Onda | PR                                                               | Branch                        | Depende de                 |
| ---- | ---------------------------------------------------------------- | ----------------------------- | -------------------------- |
| A2   | P5 · aulas por unidade, com sala                                 | `feat/api-aulas-unidade-sala` | P4a                        |
| A3   | P12 · foto de perfil                                             | `feat/api-foto-perfil`        | P1                         |
| A4   | P6a · matrícula na unidade e busca por CPF                       | `feat/api-matricula-unidade`  | P4a, P1                    |
| A5   | P6b · aluno troca e cancela o plano (vale no próximo vencimento) | `feat/api-troca-cancelamento` | P6a, P10                   |
| A5   | P14 · busca global ⌘K                                            | `feat/api-busca-global`       | P1, P4a                    |
| A6   | P15 · relatórios do admin (tendências, dicas, CSV)               | `feat/api-relatorios-admin`   | P5, P6a, P12               |
| A7   | P13 · notificações (sino)                                        | `feat/api-notificacoes`       | P5, P6b, P7, P8a, P11, P12 |

Decisões que valem para essas PRs: CPF obrigatório para contratar plano; "Mais popular" é escolhido pelo admin; redefinir a senha encerra as sessões (já na #85).

## 4. Front — ainda não começadas

- **F0-T3** · breadcrumbs aninhados com o título da página (`feat/front-breadcrumbs`). A F0-T1 já entrou (#104).
- **F1 em diante** · cada tela refeita uma vez, já igual ao protótipo e com a funcionalidade nova da API correspondente (unidades, sala, séries, sessão de treino, avaliações, notificações, busca, troca de plano, relatórios). Desvios que sobraram da #84: botões "Agendar aula"/"Começar treino" no Início; KPIs, sequência e meta no Histórico (a meta depende da P1). Em Fichas do aluno faltam idade e objetivo no cartão (P1) e o último treino por ficha.

Toda tarefa de tela compara a captura do app com o PNG do protótipo, e a PR lista os desvios intencionais.

## 5. Verificação final

- Conferir 390 px sem rolagem horizontal e foco visível por teclado em todas as telas.
- Cookie `Secure` no Safari com o compose (limitação documentada).
- Rodar na `main` final: `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build` e `pnpm --filter @gymflow/api test:e2e`.
