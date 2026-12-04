# Pendências do gymflow

Situação em 2026-12-04. Objetivo: sistema completo (front e API), fiel ao protótipo em `docs/design/gynflow.pen`, incluindo as funcionalidades que o protótipo mostra.

Fora do escopo, por decisão: depoimento fictício na landing e páginas de Termos, Privacidade e FAQ.

## 1. Concluídas (PRs na `main`)

Todas as tarefas do roteiro e do [`plano-equipe.md`](plano-equipe.md) estão na `main`. O detalhe de cada tarefa do plano em equipe (decisões e desvios intencionais do protótipo) está nas seções "Correções e achados" de lá.

### Roteiro inicial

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
| #108      | P1 · dados pessoais (telefone, nascimento, CPF) e meta mensal                                               |
| #110      | P4a · unidades (multiunidade)                                                                               |

### Plano em equipe

| Trilha                          | Tarefas e PRs                                                                                                                                                                                                                                                                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C · aluno, perfil e shell       | C1 breadcrumbs (#113) · C2 Início (#115) · C3 Meus treinos (#123) · C4 Executar treino (#124) · C5 Histórico (#125) · C6 foto de perfil (#130, #134) · C7 Perfil (#119) · C8 busca ⌘K (#126, #128) · C9 login e cadastro (#138)                                                                                                     |
| A · aulas, unidades e instrutor | A1 aula com unidade e sala (#129) · A2 Aulas coletivas (#148) · A3 Gestão de aulas (#140) · A4 sala no Início e no Histórico (#141) · A5 Gestão de unidades (#147, #151) · A6 seletor de unidade (coberta pela #133) · A7 Fichas do aluno (#144, #145, #149) · A8 Editor de ficha (#143) · A9 Meus alunos (#142)                    |
| B · matrícula, planos e admin   | B1 matrícula na unidade e CPF (#114) · B1b resumo das matrículas (#120) · B1c troca de plano (#121) · B2 Matrículas (#122) · B3 Gestão de planos (#117, #118) · B4 troca e cancelamento pelo aluno (#127) · B5 Planos do aluno (#131) · B6 relatórios e Visão geral (#132, #133) · B7 notificações (#135, #136) · B8 estados (#137) |

Fora das listas: largura do conteúdo e confirmação de saída (#116) e confirmação da troca de papel em Usuários (#139).

## 2. O que falta

Só itens da verificação final:

- Foco visível por teclado em todas as telas.
- Cookie `Secure` no Safari com o compose (limitação documentada).

Já conferidos na `main` final (`94f7a12`, 2026-12-04): `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build` (API 449 e front 308 testes) e `pnpm --filter @gymflow/api test:e2e` (358 testes). As telas comparadas com os PNGs em 1440 px e 390 px foram validadas pelo Fernando.
