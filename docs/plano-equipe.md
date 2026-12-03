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

| #   | Tarefa                                                                                                                                                                                                                                    | Tipo  | Depende de      | Branch                        | Status        |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------- | ----------------------------- | ------------- |
| C1  | **F0-T3 · breadcrumbs**: níveis aninhados ("Meus treinos › Treino A"), rótulos do protótipo e subtítulo do menu lateral ("Aluna · Performance")                                                                                           | front | —               | `feat/front-breadcrumbs`      | [x] #113      |
| C2  | **3. Início** (`aluno-inicio.png`): botões "Agendar aula" e "Começar treino" no cabeçalho, selo "Em andamento", painel "Próximo exercício", calendário sem números, links-texto, "treinou N vezes esta semana", progresso da meta (P1)    | front | P1 ✓            | `feat/front-inicio-prototipo` | [x] #115      |
| C3  | **5. Meus treinos** (`meus-treinos.png`): faixa "Rafael é seu instrutor", letra A/B/C no cartão, selo Em andamento/Concluído/Não iniciado, "último: Hoje", etiquetas com os exercícios                                                    | front | —               | `feat/front-meus-treinos`     | [x] #123      |
| C4  | **6. Executar treino e 6m** (`executar-treino.png`, `treino-mobile.png`): lista num cartão com progresso e selos "Feito/Agora", painel com Séries/Reps/Carga e séries para marcar, cronômetro de descanso, toast, breadcrumb              | front | —               | `feat/front-executar-treino`  | [x] #124      |
| C5  | **8. Histórico** (`historico.png`): 4 KPIs grandes com tendência e sequência, gráfico mais alto com a meta e o mês atual em destaque                                                                                                      | front | P1 ✓            | `feat/front-historico`        | [x] #125      |
| C6  | **P12 · foto de perfil** (API): upload, troca e remoção; a imagem fica no Postgres (`bytea`), decisão do José                                                                                                                             | API   | P1 ✓            | `feat/api-foto-perfil`        | [ ]           |
| C7  | **9. Perfil** (`perfil.png`): cartões editáveis "Dados pessoais" (telefone, nascimento, CPF) e "Senha e acesso", avatar com "Trocar foto", "Aluna desde…", unidade; ❓ CPF pedido no Perfil ou na contratação (combinar com Fernando, B2) | front | P1 ✓, P4a ✓, C6 | `feat/front-perfil`           | [x] #119      |
| C8  | **P14 · busca global ⌘K** (API + front no cabeçalho do shell)                                                                                                                                                                             | ambos | P1 ✓, P4a ✓     | `feat/api-busca-global`       | [x] #126 #128 |
| C9  | **Login e cadastro**: conferência final com `login.png` e `cadastro.png` (fotos já na #105, recuperar senha na #106)                                                                                                                      | front | —               | —                             | [ ]           |

### Correções e achados — José

- **C1:** página interna define os níveis da trilha com `useBreadcrumbTrail` (`front/src/components/layout/use-breadcrumb-trail.ts`); a topbar e o título do cabeçalho mobile leem dali. Feito em Treino (aluno), Fichas do aluno, Nova ficha e Editor de ficha.
- **C1, desvio intencional:** o protótipo escreve "Aluna" e "Administradora"; o app não guarda gênero, então o menu lateral usa "Aluno · <plano>" e "Administrador".
- **Para C4:** na tela do treino, o link "← Meus treinos" acima do título repete o breadcrumb; o protótipo não tem esse link. Tirar ao refazer a tela.
- **C3:** cada cartão mostra a última vez que a ficha foi feita ("último: Seg, 24/11"), e a barra conta os exercícios feitos naquele dia, não só hoje. Situações: Em andamento (treino aberto ou parte feita hoje), Concluído (todos no último dia), Não iniciado (nunca feita) e **Incompleto** (parte feita num dia anterior), que o protótipo não tem: sem ele, uma ficha deixada pela metade apareceria como "Não iniciado". O Meus treinos busca o histórico inteiro de conclusões (`GET /completions/me` sem `from`).
- **C3, desvios intencionais:** o botão "Enviar mensagem" da faixa do instrutor fica de fora (não há troca de mensagens no escopo). A letra do cartão segue a ordem da lista (A, B, C…), não o nome da ficha. A "Próxima reavaliação" saiu de baixo do título e foi para a faixa do instrutor, como no protótipo; o componente `NextAssessmentNote` virou o hook `useNextAssessmentOn`.
- **C4:** cabeçalho sem cartão (título, dados da ficha e os controles do treino à direita) e sem o link "← Meus treinos", que repetia o breadcrumb. A lista fica num cartão "Exercícios" com o progresso no topo, "Feito" e o selo "Agora" no próximo pendente. O painel mostra Séries/Reps/Carga, as séries para marcar (com repetições e carga editáveis em cada uma) e o cronômetro de descanso, que começa ao marcar uma série e avisa com um toast quando acaba. Concluir envia só as séries marcadas; sem nenhuma marcada, todas, como antes. Ao concluir, toast "Remada curvada concluído · Faltam 2 exercícios".
- **C4, desvios intencionais:** o comentário para o instrutor não está no protótipo, mas faz parte do escopo: fica recolhido no link "Comentário para o instrutor". No celular o painel continua embaixo da lista, sem o botão fixo "Concluir Tríceps na polia" do protótipo (ele concluiria sem as séries marcadas). Sem carga prescrita, o bloco Carga mostra "Corporal".
- **C5:** os quatro números do mês ficam num cartão só: "Treinos no mês" (dias com treino, com "+N vs. outubro" em verde ou "−N" em vermelho), "Aulas no mês" (presenças, com a aula favorita), "Sequência atual" (dias seguidos com treino ou aula com presença, terminando hoje ou ontem, com o recorde) e "Exercícios concluídos" no mês. O gráfico ficou mais alto e mostra "Meta: N treinos/mês" quando o aluno tem meta (P1). O relatório carrega sempre os últimos 6 meses (para comparar com o mês anterior e calcular o recorde); o seletor de período só recorta o gráfico e as atividades, sem nova carga. Datas das atividades como no protótipo ("Sáb, 22/11").
- **C5, desvios intencionais:** as atividades continuam com o nome da ficha e "N exercícios concluídos" em vez de "Treino A concluído / parcial · 8 de 8": a conclusão não traz quantos exercícios a ficha tinha naquele dia. O recorde de sequência considera os últimos 6 meses.
- **C8:** `GET /search?q=` (2 a 80 caracteres, até 5 por tipo). Aluno: as próprias fichas, aulas dos próximos 14 dias e planos ativos. Instrutor: alunos ativos, fichas de qualquer aluno e aulas. Admin: usuários (também pelo CPF completo, que nunca volta na resposta), planos em qualquer status, aulas e unidades. No front, "Buscar… ⌘K" no cabeçalho do desktop abre uma janela com as páginas do menu (filtradas no front) e os resultados da API; setas, Enter e Esc.
- **C8, desvios intencionais:** unidades não aparecem no front até existir a tela da A5. No celular não há campo de busca (o protótipo não mostra); ⌘K/Ctrl+K funciona com teclado. Aulas ainda sem unidade (P5).
- **C6, decisão do José:** a foto de perfil fica no Postgres, numa coluna `bytea`, sem volume nem serviço externo.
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
| B4  | **P6b · troca e cancelamento do plano** (API): vale no próximo vencimento                                                                                                                                                                                                                                | API   | B1, P10 ✓   | `feat/api-troca-cancelamento` | [ ]            |
| B5  | **4. Planos e 4b. Confirmar** (`planos.png`, `planos-confirmar.png`): "R$" menor que o valor, sem a linha "N meses de duração", "Cancelar plano" e "Mudar para…" com a diferença proporcional, resumo da confirmação em linhas (rótulo à esquerda, valor à direita)                                      | front | B4          | `feat/front-planos-aluno`     | [ ]            |
| B6  | **P15 · relatórios** (API) e **13. Visão geral** (`admin-visao-geral.png`): tendências nos KPIs ("+38 este mês"), dica embaixo de "Ocupação", botão "Novo aluno", CSV; ❓ de onde vêm as dicas                                                                                                           | ambos | A1, B1, C6  | `feat/api-relatorios-admin`   | [ ]            |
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
- **B1c/B2, decisões do Fernando:** trocar de plano encerra a matrícula atual hoje (as mensalidades que ainda vão vencer são canceladas; as vencidas continuam cobradas) e abre uma nova no plano escolhido, começando hoje, na mesma unidade e situação. O "Registrar pagamento" do cabeçalho da tela 15 pede o aluno e lista as mensalidades pendentes dele para escolher qual pagar (a mais antiga já marcada). Efeito conhecido: a troca conta em "Canceladas (30d)".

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
| 2026-12-03 | José     | Bruno (A7)      | O relatório "Frequência e treinos" da tela do aluno (instrutor) agora usa os números do mês da C5: saíram os cartões "Faltas", "Sem registro" e "Frequência %". A falta continua nas atividades ("Falta"). Se a A7 precisar do percentual, ele ainda vem em `summary` de `GET /attendance` e pode voltar num cartão próprio da tela do instrutor.                                    |

## Verificação final (quando tudo tiver entrado)

- [ ] Todas as telas comparadas com os PNGs em 1440 px e 390 px, sem rolagem horizontal no celular
- [ ] Foco visível por teclado em todas as telas
- [ ] Cookie `Secure` no Safari com o compose (limitação já documentada)
- [ ] Definição de pronto completa e e2e na `main` final
- [ ] `docs/pendencias.md` e `docs/estado-do-projeto.md` atualizados
