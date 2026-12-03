# Plano de trabalho da equipe — José, Fernando e Bruno

Situação em 2026-12-03. Objetivo: terminar o gymflow com **todas as telas iguais ao protótipo** (`docs/design/gynflow.pen`) e com as funcionalidades que o protótipo mostra, em três trilhas que rodam em paralelo sem se atropelar.

Este arquivo é o plano vivo: cada pessoa (e a IA que trabalha com ela) atualiza a **própria seção** conforme avança. O contexto e as dependências estão em [`estado-do-projeto.md`](estado-do-projeto.md); as regras de código, em [`AGENTS.md`](../AGENTS.md).

## Como a IA deve trabalhar

Vale para qualquer agente de IA (Claude Code, Codex, Cursor…) que pegar uma tarefa deste plano.

1. **Siga o `AGENTS.md` à risca.** Leia o [`AGENTS.md`](../AGENTS.md) da raiz e o da app em que vai mexer ([`front/AGENTS.md`](../front/AGENTS.md) ou [`api/AGENTS.md`](../api/AGENTS.md)) antes de alterar qualquer arquivo. Em conflito, a raiz prevalece. Isso inclui: tipagem sem atalhos, camadas, uma branch por assunto, Conventional Commits em português, nada direto na `main`, sem assinatura de IA, sem afrouxar lint/tsconfig/testes para passar o CI.
2. **Trabalhe só na sua trilha.** Pegue a próxima tarefa não marcada da seção da pessoa com quem você trabalha. Antes de começar, confira `gh pr list` e as branches remotas para não repetir trabalho de outra trilha, e marque a tarefa como sua: abra uma PR em rascunho logo no início ou avise no canal do time. Trabalho que fica só na máquina de alguém não aparece para os outros; faça push cedo.
3. **Compare com o protótipo.** Toda tarefa de tela abre o PNG em [`design/png/`](design/png/) (ou o frame no `.pen`) e o compara com a captura do app em 1440 px e em 390 px. O que ficar diferente de propósito vai na descrição da PR como "desvio intencional".
4. **Teste antes de dizer que terminou.** Rode a definição de pronto na raiz e, se mexeu em API ou fluxo de dados, o e2e:

   ```bash
   pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build
   pnpm --filter @gymflow/api test:e2e   # com pnpm db:up
   ```

   Regra de negócio nova tem teste unitário; rota nova ou alterada tem e2e com o caminho feliz e os erros 400/401/403/404/409 que fizerem sentido. Migration nova é conferida num banco temporário com um segundo `migration:generate` ("No changes").

5. **Peça confirmação para commit, push e PR.** A pessoa responsável aprova cada um.
6. **Mantenha o plano vivo.** Na mesma PR da tarefa, atualize a sua seção:
   - marque a tarefa como feita, com o número da PR;
   - registre em **Correções e achados** o que descobriu no caminho (bug, desvio do protótipo, regra que faltou, teste frágil) e, se virar trabalho, acrescente uma tarefa nova na lista;
   - achado que é de outra trilha vai em [Achados para outras trilhas](#achados-para-outras-trilhas), com o nome de quem deve olhar — não edite a seção de outra pessoa.
7. **Pergunte quando a decisão não for técnica.** As perguntas em aberto estão marcadas com ❓; não invente a resposta.

## Divisão

| Trilha                          | Pessoa   | Começa com             | Domínio (módulos da API e telas)                                                              |
| ------------------------------- | -------- | ---------------------- | --------------------------------------------------------------------------------------------- |
| C · aluno, perfil e shell       | José     | F0-T3 e telas do aluno | `users` (foto), busca ⌘K, shell (`components/layout`), telas do aluno, login e cadastro       |
| A · aulas, unidades e instrutor | Bruno    | P5 (API)               | `classes`, `units`, telas de aulas, gestão de unidades, telas do instrutor                    |
| B · matrícula, planos e admin   | Fernando | P6a (API)              | `subscriptions`, `plans`, relatórios, notificações, telas de planos e do admin (exceto aulas) |

Ordem sugerida dentro de cada trilha: tarefas que não esperam API nova primeiro; quando uma API sai, o front dela vem logo depois.

## Trilha C — José (aluno, perfil e shell)

| #   | Tarefa                                                                                                                                                                                                                                    | Tipo  | Depende de      | Branch                        | Status   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------- | ----------------------------- | -------- |
| C1  | **F0-T3 · breadcrumbs**: níveis aninhados ("Meus treinos › Treino A"), rótulos do protótipo e subtítulo do menu lateral ("Aluna · Performance")                                                                                           | front | —               | `feat/front-breadcrumbs`      | [x] #113 |
| C2  | **3. Início** (`aluno-inicio.png`): botões "Agendar aula" e "Começar treino" no cabeçalho, selo "Em andamento", painel "Próximo exercício", calendário sem números, links-texto, "treinou N vezes esta semana", progresso da meta (P1)    | front | P1 ✓            | `feat/front-inicio-prototipo` | [x] #115 |
| C3  | **5. Meus treinos** (`meus-treinos.png`): faixa "Rafael é seu instrutor", letra A/B/C no cartão, selo Em andamento/Concluído/Não iniciado, "último: Hoje", etiquetas com os exercícios                                                    | front | —               | `feat/front-meus-treinos`     | [ ]      |
| C4  | **6. Executar treino e 6m** (`executar-treino.png`, `treino-mobile.png`): lista num cartão com progresso e selos "Feito/Agora", painel com Séries/Reps/Carga e séries para marcar, cronômetro de descanso, toast, breadcrumb              | front | —               | `feat/front-executar-treino`  | [ ]      |
| C5  | **8. Histórico** (`historico.png`): 4 KPIs grandes com tendência e sequência, gráfico mais alto com a meta e o mês atual em destaque                                                                                                      | front | P1 ✓            | `feat/front-historico`        | [ ]      |
| C6  | **P12 · foto de perfil** (API): upload, troca e remoção; ❓ onde guardar (o `AGENTS.md` proíbe SDK externo sem pedido; caminho natural: volume do Docker)                                                                                 | API   | P1 ✓            | `feat/api-foto-perfil`        | [ ]      |
| C7  | **9. Perfil** (`perfil.png`): cartões editáveis "Dados pessoais" (telefone, nascimento, CPF) e "Senha e acesso", avatar com "Trocar foto", "Aluna desde…", unidade; ❓ CPF pedido no Perfil ou na contratação (combinar com Fernando, B2) | front | P1 ✓, P4a ✓, C6 | `feat/front-perfil`           | [x] #119 |
| C8  | **P14 · busca global ⌘K** (API + front no cabeçalho do shell)                                                                                                                                                                             | ambos | P1 ✓, P4a ✓     | `feat/api-busca-global`       | [ ]      |
| C9  | **Login e cadastro**: conferência final com `login.png` e `cadastro.png` (fotos já na #105, recuperar senha na #106)                                                                                                                      | front | —               | —                             | [ ]      |

### Correções e achados — José

- **C1:** página interna define os níveis da trilha com `useBreadcrumbTrail` (`front/src/components/layout/use-breadcrumb-trail.ts`); a topbar e o título do cabeçalho mobile leem dali. Feito em Treino (aluno), Fichas do aluno, Nova ficha e Editor de ficha.
- **C1, desvio intencional:** o protótipo escreve "Aluna" e "Administradora"; o app não guarda gênero, então o menu lateral usa "Aluno · <plano>" e "Administrador".
- **Para C4:** na tela do treino, o link "← Meus treinos" acima do título repete o breadcrumb; o protótipo não tem esse link. Tirar ao refazer a tela.
- **C2, desvios intencionais:** o protótipo mostra "~55 min" de duração estimada, mas a ficha não tem esse dado, então a linha mostra só exercícios e instrutor. A faixa do plano mantém a data com o ano ("27/12/2026"), que o protótipo abrevia para "05/12".
- **C2:** "treinou N vezes esta semana" conta dias com exercício concluído, da segunda até hoje; presença em aula coletiva não entra. A semana pode começar no mês anterior, então o Início carrega as conclusões desde a segunda, e o calendário do mês filtra só o mês.
- **C2:** a "Sala 2" das próximas aulas depende da P5 e fica para a A4 (Bruno).
- **Largura do conteúdo (fora da lista, pedido do José):** o conteúdo do shell deixou de ficar centralizado em 1112 px e passa a ocupar a largura ao lado da barra lateral, alinhado à esquerda, até 1600 px, com 32 px de margem. Em 1440 px quase nada muda (o protótipo foi desenhado nessa largura); a diferença aparece em telas maiores. A lista de fichas do aluno ganha 3 colunas a partir de 1536 px.
- **Barra lateral e sair (fora da lista, pedido do José):** o rótulo "MENU" saiu da barra lateral. Sair da conta agora pede confirmação ("Sair da conta?"). O `Dialog` passou a renderizar no `<body>` (`BodyPortal`): aberto de dentro da barra lateral, ele ficava preso nela, porque a barra usa `translate` e isso prende o `position: fixed`.
- **Ações sem confirmação ainda:** o atalho de ativar/desativar plano saiu da tabela na B3 (#118); a situação agora só muda ao salvar o painel. Falta a troca de papel em Usuários, aplicada direto ao escolher no select (promover alguém a admin num clique). A tela não está em nenhuma trilha; fica para uma PR à parte.
- **C7, decisões do José:** a foto fica para depois da C6: o avatar mostra as iniciais e o "Trocar foto" entra com a API de foto. O CPF é pedido no Perfil, em "Dados pessoais"; depois de salvo fica só para leitura ("Para corrigir o CPF, fale com a recepção"). A contratação (B2, Fernando) pode mandar o aluno ao Perfil quando faltar o CPF.
- **C7, desvios intencionais:** a linha "Unidade" da matrícula fica de fora até a matrícula ter unidade (P6a, B1). "Aluna desde" vira "Aluno desde" (o app não guarda gênero). A troca de senha segue o protótipo, sem campo de confirmação: a senha atual é exigida e, se o aluno errar a nova, ele pode usar "Esqueceu a senha?".
- **C7:** `useSingleFlightSubmit` saiu de `features/auth/hooks` para `lib/`, porque o Perfil também usa. Exportá-lo pelo `index.ts` do auth quebrava o login (página de servidor importando um hook).

## Trilha A — Bruno (aulas, unidades e instrutor)

| #   | Tarefa                                                                                                                                                                                                                                                         | Tipo  | Depende de | Branch                        | Status |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ---------- | ----------------------------- | ------ |
| A1  | **P5 · aulas por unidade, com sala** (API): unidade e sala na aula, filtros por unidade, seed                                                                                                                                                                  | API   | P4a ✓      | `feat/api-aulas-unidade-sala` | [ ]    |
| A2  | **7. Aulas coletivas e 7m** (`aulas.png`, `aulas-mobile.png`): faixa de dias (Seg 24 … Dom 30) no lugar de "semana anterior/próxima", filtros de modalidade e horário, abas "Agenda / Minhas reservas · N", divisão Manhã / Tarde e noite, sala                | front | A1         | `feat/front-aulas-prototipo`  | [ ]    |
| A3  | **16. Gestão de aulas** (`admin-aulas.png`, rota `/equipe/aulas`): grade semanal (horário × dia) com cartões de lotação no lugar da tabela; unidade e sala ao criar aula                                                                                       | front | A1         | `feat/front-gestao-aulas`     | [ ]    |
| A4  | **Sala nas próximas aulas** do Início e nas atividades do Histórico (combinar com José, que mexe nessas telas em C2 e C5)                                                                                                                                      | front | A1, C2, C5 | —                             | [ ]    |
| A5  | **Gestão de unidades** (sem protótipo): CRUD de unidades e unidades do instrutor; ❓ em `/admin/usuarios` ou tela nova. Seguir o padrão visual das telas do admin                                                                                              | front | P4a ✓      | `feat/front-unidades`         | [ ]    |
| A6  | **Seletor de unidade** na Visão geral (`/admin`); combinar com Fernando, que refaz essa tela em B6                                                                                                                                                             | front | P4a ✓      | —                             | [ ]    |
| A7  | **11. Fichas do aluno** (`fichas-aluno.png`): lista única com letras, alça de arrastar, "Atualizar ficha", menu ⋮, datas de avaliação no cartão do aluno, "Últimas execuções" e último treino por ficha, idade e objetivo (P1), definir a meta mensal do aluno | front | P1 ✓       | `feat/front-fichas-aluno`     | [ ]    |
| A8  | **12. Editor de ficha** (`editor-ficha.png`): os 4 campos do cabeçalho numa linha, reordenar arrastando, unidades nos campos ("40 kg", "90s"); corrigir o breadcrumb que mostra só "Instrutor"                                                                 | front | —          | `feat/front-editor-ficha`     | [ ]    |
| A9  | **10. Meus alunos** (`meus-alunos.png`): "Ver fichas" como link-texto e filtros ao lado da busca                                                                                                                                                               | front | —          | `feat/front-meus-alunos`      | [ ]    |

### Correções e achados — Bruno

- _(a IA registra aqui o que descobrir ao implementar)_

## Trilha B — Fernando (matrícula, planos e admin)

| #   | Tarefa                                                                                                                                                                                                                                                                                                   | Tipo  | Depende de  | Branch                        | Status         |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ----------- | ----------------------------- | -------------- |
| B1  | **P6a · matrícula na unidade e busca por CPF** (API)                                                                                                                                                                                                                                                     | API   | P4a ✓, P1 ✓ | `feat/api-matricula-unidade`  | [x] #114       |
| B1b | **Resumo e paginação das matrículas** (API): contagens para os 4 KPIs, situações derivadas Pendente e Inadimplente para as abas, paginação e CSV — o que a B2 precisa e a B1 não trouxe                                                                                                                  | API   | B1          | `feat/api-resumo-matriculas`  | [x] #120       |
| B1c | **Troca de plano** (API): `POST /subscriptions/:id/plan-change` para o "Alterar plano" do menu ⋮ da tela 15                                                                                                                                                                                              | API   | B1b         | `feat/api-trocar-plano`       | [x] #121       |
| B2  | **15. Matrículas e mensalidades** (`admin-matriculas.png`): 4 KPIs (Ativas, Pendentes, Inadimplentes, Canceladas), busca por nome ou CPF, matrícula na unidade, abas Pendentes/Inadimplentes, filtro por plano, colunas Desde/Vencimento/Valor, menu ⋮, paginação, "Exportar CSV", "Registrar pagamento" | front | B1          | `feat/front-matriculas`       | [ ]            |
| B3  | **14. Gestão de planos** (`admin-planos.png`): edição num painel ao lado da tabela (no lugar da janela) e coluna "Assinantes"                                                                                                                                                                            | front | —           | `feat/front-gestao-planos`    | [x] #117, #118 |
| B4  | **P6b · troca e cancelamento do plano** (API): vale no próximo vencimento                                                                                                                                                                                                                                | API   | B1, P10 ✓   | `feat/api-troca-cancelamento` | [x] #127       |
| B5  | **4. Planos e 4b. Confirmar** (`planos.png`, `planos-confirmar.png`): "R$" menor que o valor, sem a linha "N meses de duração", "Cancelar plano" e "Mudar para…" com a diferença proporcional, resumo da confirmação em linhas (rótulo à esquerda, valor à direita)                                      | front | B4          | `feat/front-planos-aluno`     | [ ]            |
| B6  | **P15 · relatórios** (API) e **13. Visão geral** (`admin-visao-geral.png`): tendências nos KPIs ("+38 este mês"), dica embaixo de "Ocupação", botão "Novo aluno", CSV; ❓ de onde vêm as dicas                                                                                                           | ambos | A1, B1, C6  | `feat/api-relatorios-admin`   | [x] #132/#133  |
| B7  | **P13 · notificações** (API + sino no shell): ❓ consulta periódica ou envio pelo servidor, e quais eventos notificam. Fica para o fim; quem terminar a própria trilha antes pode assumir, avisando                                                                                                      | ambos | A1, B4, C6  | `feat/api-notificacoes`       | [ ]            |
| B8  | **17–19. Estados** (`403.png`, `404.png`, `estados-dados.png`): conferência final; o 403 virou toast por decisão (#104)                                                                                                                                                                                  | front | —           | —                             | [ ]            |

### Correções e achados — Fernando

- **B1:** a matrícula ganhou unidade (`unitId`, FK com RESTRICT; as que já existiam foram para a unidade padrão). `POST /subscriptions` aceita `unitId` opcional (sem ele, vale a padrão) e responde 400 "Cadastre seu CPF antes de contratar um plano" a quem não tem CPF. `GET /subscriptions` filtra por `planId`, `unitId` e `search` (nome, e-mail ou começo do CPF, com ou sem máscara). A resposta traz `unit` e o `cpf` do aluno.
- **B1:** a unidade fica travada para leitura durante a contratação, então desativá-la no meio não deixa entrar matrícula em unidade inativa.
- **B1:** o protótipo da tela 15 pede contagens, abas Pendentes/Inadimplentes, paginação e CSV, que não cabem na B1: viraram a B1b.
- **B1 · CPF (resolvido):** o merge da #114 esperava o app ter onde o aluno informar o CPF. Resolvido pela C7 (#119): o CPF é pedido no Perfil. Na contratação (B5), se faltar o CPF, mandar o aluno ao Perfil.
- **B3:** a coluna "Assinantes" precisava de dado que a API não tinha: virou a #117 (`GET /plans/subscriber-counts`, matrículas ativas por plano). Desvios intencionais do protótipo listados na #118 (sem o atalho de ativar/desativar na linha; Status em vez da chave "Disponível para contratação", porque o plano tem rascunho; Benefícios e "Mais popular" mantidos).
- **B1b, decisão do Fernando:** "Pendente" é matrícula aberta (ativa ou suspensa) com mensalidade vencida há até 30 dias; "Inadimplente", vencida há mais de 30 dias. A tolerância fica em `OVERDUE_TOLERANCE_DAYS` (`subscription-situation.ts`). "Canceladas (30d)" usa a nova coluna `cancelled_at`; as canceladas antes dela ficam com a data da última alteração.
- **B1b:** o CSV da tela 15 sai no front, a partir de `GET /subscriptions` com os mesmos filtros (lista completa), para não abrir exceção no envelope padronizado de resposta.
- **B1c/B2/B4, decisões do Fernando:** trocar de plano (admin ou aluno) vale na hora e mantém o dia de vencimento: a matrícula atual é encerrada (o mês corrente continua cobrado pelo preço atual, pago ou não; as mensalidades seguintes são canceladas) e uma nova começa hoje no plano escolhido, na mesma unidade e situação. A primeira mensalidade dela, no próximo vencimento, leva a diferença proporcional aos dias que faltam do mês (desconto no downgrade, nunca abaixo de zero); a conta fica em `plan-change-billing.ts` e `GET /subscriptions/:id/plan-change-preview` mostra a prévia. Os meses de cobrança contam a partir do primeiro vencimento da matrícula (numa criada por troca, ele é o dia do aluno, não o da troca); numa segunda troca no mesmo mês, o acerto da primeira passa para a nova mensalidade. Com mensalidade futura já paga, trocar e cancelar respondem 409 e ficam com a recepção. Quando o aluno cancela, mantém o acesso até a véspera do próximo vencimento. O "Registrar pagamento" do cabeçalho da tela 15 pede o aluno e lista as mensalidades vencidas e a próxima (a mais antiga já marcada). Efeito conhecido: a troca conta em "Canceladas (30d)".
- **B4:** o aluno usa as mesmas rotas de troca do admin (`GET /subscriptions/:id/plan-change-preview?planId=` e `POST /subscriptions/:id/plan-change`), só na própria matrícula ativa: a de outro aluno responde 404 e a suspensa, 409 ("fale com a recepção"). Decisão do Fernando: com mensalidade em atraso, troca e cancelamento pelo aluno também respondem 409 ("regularize o pagamento ou fale com a recepção"); o admin troca mesmo assim, porque é quem negocia o atraso. `POST /subscriptions/:id/cancellation` (só aluno) cancela com acesso até `accessUntil` (nova coluna `access_until`, que vem nas respostas). Quem cancelou continua podendo reservar aulas até esse dia; a matrícula já aparece como cancelada no admin.
- **B6, decisões do Fernando:** `GET /reports/overview?unitId=` (só admin) dá os números da Visão geral. "Inadimplentes" segue a regra da B1b (atraso acima de 30 dias), em percentual das matrículas abertas. A tendência de "Matrículas ativas" conta as contratadas no mês, sem as trocas de plano (nova coluna `previous_subscription_id`, gravada na troca). A de "Receita prevista" compara a soma das mensalidades não canceladas que vencem no mês com a do mês anterior. As dicas saem de regras fixas em `reports/occupancy.ts`, no máximo uma: turma (modalidade e horário) lotada em 3 ou mais dos últimos 7 dias sugere abrir outra; sem isso, a modalidade abaixo de 30% sugere rever os horários. O CSV exporta as mensalidades a receber. Pendência: a ocupação ainda soma todas as unidades, porque a aula só ganha unidade na A1 (#129); o filtro entra quando ela for mergeada.

## Pontos de conflito e combinados

| Onde                                  | Regra                                                                                                     |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Migrations                            | Gerar a partir da `main` atualizada; quem entra depois renumera a sua para depois da última da `main`.    |
| Seed da API                           | Quem entra depois atualiza com a `main` e roda o `seed.e2e-spec.ts`.                                      |
| Shell (`front/src/components/layout`) | Dono: José (C1, C8). Bruno e Fernando pedem a mudança ou combinam antes (ex.: sino em B7).                |
| `components/ui/`                      | Componente novo genérico pode ser criado por qualquer um; alterar um existente, avisar na PR.             |
| Início e Histórico                    | Dono: José. A sala das aulas (A4) entra depois de C2 e C5, combinando com ele.                            |
| Visão geral (`/admin`)                | Dono: Fernando. O seletor de unidade (A6) entra combinando com ele.                                       |
| Módulo `users` da API                 | C6 (foto) e B1 (busca por CPF) mexem nele: não abrir as duas PRs ao mesmo tempo sem combinar os arquivos. |
| Este arquivo                          | Cada um edita só a própria seção; achados para outros vão na lista abaixo.                                |

Antes de começar o plano, cada pessoa confirma que não tem trabalho só na própria máquina (branch sem push, worktree, alteração sem commit) e publica ou descarta.

Cada tarefa que tem API e front vira duas PRs, uma para cada. A PR da API traz os formatos de requisição e resposta na descrição, para o front começar sem esperar o merge. A PR do front diz "Depende da #N".

## Achados para outras trilhas

| Data       | De       | Para            | Achado                                                                                                                                                                                                                                                                                                                                                                               |
| ---------- | -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2026-12-03 | José     | Bruno, Fernando | O conteúdo do shell agora ocupa a largura ao lado da barra lateral (até 1600 px, alinhado à esquerda). Nas telas novas, não centralizem a página com `mx-auto`/`max-w-*`; confiram em 1440 e 1920 px e, em grades de cartões, usem `2xl:` para mais colunas quando os cartões ficarem largos demais.                                                                                 |
| 2026-12-03 | José     | Bruno, Fernando | Página nova com nível abaixo do menu (ex.: detalhe de aula ou de matrícula) usa `useBreadcrumbTrail([...])` para aparecer na trilha e no título mobile, como em `workout-edit-content.tsx`.                                                                                                                                                                                          |
| 2026-12-03 | José     | Bruno, Fernando | Banco local criado antes da #108 e da #110 não tem meta mensal, dados pessoais nem unidades no seed. Para ver esses dados nas telas, recriem o banco e rodem o seed.                                                                                                                                                                                                                 |
| 2026-12-03 | José     | Fernando        | O CPF agora é pedido no Perfil (C7). Na contratação (B2), se `GET /users/me` vier com `cpf: null`, mande o aluno ao Perfil (`/perfil`) em vez de pedir o CPF de novo.                                                                                                                                                                                                                |
| 2026-12-03 | Fernando | José            | Contratar plano agora exige CPF (400 "Cadastre seu CPF antes de contratar um plano"). Resolvido pela C7 (#119): o CPF é pedido no Perfil.                                                                                                                                                                                                                                            |
| 2026-12-03 | Fernando | Bruno           | `UnitsService.findActiveOrDefault(user, unitId?)` (exportado pelo `UnitsModule`) devolve a unidade informada, se ativa, ou a padrão: dá para reusar na A1 em vez de repetir a regra.                                                                                                                                                                                                 |
| 2026-12-03 | Fernando | José, Bruno     | Depois da #114, a API não sobe num banco local que já tenha matrículas ("column unit_id contains null values"): fora de produção o schema vem do `synchronize`, que não preenche a unidade das matrículas antigas. Recriem o banco e rodem o seed (o banco de teste do e2e também, se sobrou matrícula de uma execução anterior). Em produção a migration preenche a unidade padrão. |
| 2026-12-03 | Fernando | Bruno           | Na B6 o seletor de unidade da Visão geral (A6) entra junto com a tela refeita; a A6 pode ser dada como coberta por ela. A migration da #129 usa o timestamp `1796260300000`, que a `main` já tem (`AddSubscriptionCancelledAt`): renumere para depois da última da `main`.                                                                                                           |

## Verificação final (quando tudo tiver entrado)

- [ ] Todas as telas comparadas com os PNGs em 1440 px e 390 px, sem rolagem horizontal no celular
- [ ] Foco visível por teclado em todas as telas
- [ ] Cookie `Secure` no Safari com o compose (limitação já documentada)
- [ ] Definição de pronto completa e e2e na `main` final
- [ ] `docs/pendencias.md` e `docs/estado-do-projeto.md` atualizados
