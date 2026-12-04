# gymflow — o que foi feito e o que falta

Situação em 2026-12-04.

## Resumo

O roteiro está completo: as 20 telas do protótipo `docs/design/gynflow.pen` (landing, auth, aluno, instrutor, admin e estados) e as funcionalidades que elas mostram estão na `main`, front e API. O trabalho final foi dividido em três trilhas no [`plano-equipe.md`](plano-equipe.md), todas concluídas; a lista de PRs por tarefa está em [`pendencias.md`](pendencias.md).

Falta só parte da verificação final: foco visível por teclado em todas as telas e o cookie `Secure` no Safari com o compose.

Fora do escopo, por decisão do time: depoimento fictício na landing e nas telas de entrada, e as páginas de Termos, Privacidade e FAQ. As funcionalidades além do escopo original estão no README ("Decisões e funcionalidades além do escopo").

## Concluído

- **Roteiro inicial** (#84 a #110): F0-T0 a F0-T2, P1 a P4a, P7 a P11, F1, landing e recuperação de senha.
- **Trilha C · aluno, perfil e shell** (José): breadcrumbs, Início, Meus treinos, Executar treino, Histórico, Perfil com foto, busca global ⌘K, login e cadastro.
- **Trilha A · aulas, unidades e instrutor** (Bruno, José e Fernando): aula com unidade e sala, agenda do aluno, gestão de aulas em grade semanal, gestão de unidades, Fichas do aluno, Editor de ficha, Meus alunos.
- **Trilha B · matrícula, planos e admin** (Fernando): matrícula na unidade e busca por CPF, Matrículas e mensalidades, gestão de planos, troca e cancelamento do plano, relatórios da Visão geral, notificações do sino, estados de carregamento e erro.

## Decisões que fecharam as perguntas em aberto

| Pergunta                        | Decisão                                                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| P12 · onde guardar a foto       | No Postgres, numa coluna `bytea`, sem volume nem serviço externo (José, C6)                                        |
| P13 · como o sino recebe avisos | Consulta `GET /notifications` a cada 60 s e quando a aba volta ao foco; os eventos estão na B7 do plano (Fernando) |
| P15 · de onde vêm as dicas      | Regras fixas sobre os números (`reports/occupancy.ts`), no máximo uma dica (Fernando, B6)                          |
| Gestão de unidades              | Tela nova `/admin/unidades`; o vínculo instrutor ↔ unidade fica na linha do instrutor em Usuários (Fernando, A5)   |
| CPF para contratar plano        | Pedido no Perfil; a contratação manda o aluno ao Perfil quando falta o CPF (José, C7)                              |
| Reserva de aula e unidade       | A matrícula vale para a rede toda: o aluno reserva aula em qualquer unidade (Fernando, A1)                         |

## Verificação final

Na `main` final (`94f7a12`, 2026-12-04):

- [x] Definição de pronto completa (`pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`: API 449 e front 308 testes) e e2e da API (358 testes)
- [x] Telas comparadas com os PNGs em 1440 px e 390 px, sem rolagem horizontal no celular (validado pelo Fernando)
- [x] `docs/pendencias.md` e este arquivo atualizados
- [ ] Foco visível por teclado em todas as telas
- [ ] Cookie `Secure` no Safari com o compose (limitação já documentada)

Cada PR continua com a mesma definição de pronto do [`AGENTS.md`](../AGENTS.md), e o e2e (`pnpm --filter @gymflow/api test:e2e`, com `pnpm db:up`) quando muda API ou fluxo de dados.
