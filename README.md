# gymflow

Sistema de gestão para redes de academias: planos de assinatura, matrículas, fichas de treino, aulas coletivas com controle de vagas e histórico de frequência. Atende **alunos**, **instrutores** e **administradores**.

Escopo completo em [`docs/escopo.txt`](docs/escopo.txt).

## Stack

| Camada   | Tecnologias                                                                                                   |
| -------- | ------------------------------------------------------------------------------------------------------------- |
| `front/` | Next.js (App Router) + React, Tailwind CSS, React Hook Form + Zod, Motion, Zustand, Lucide React, fonte Geist |
| `api/`   | NestJS, TypeORM, class-validator, JWT, bcrypt                                                                 |
| Banco    | PostgreSQL em container (Docker Compose)                                                                      |

Monorepo com **pnpm workspaces**.

## Estrutura

```
gymflow/
├── front/                 # Next.js — organização feature-based
│   └── src/
│       ├── app/           # rotas: (auth) e (app)
│       ├── features/      # auth, landing, dashboard, plans, workouts, classes,
│       │                  # attendance, instructor, admin, users, profile
│       │   └── <feature>/{components,hooks,schemas,services}
│       ├── components/    # ui/ e layout/ compartilhados
│       ├── lib/           # cliente HTTP, utilitários
│       └── stores/        # stores Zustand
├── api/                   # NestJS — controller / service / repository
│   └── src/
│       ├── modules/       # auth, users, plans, subscriptions, workouts, classes, attendance
│       ├── common/        # filters, interceptors, middleware, guards, decorators
│       └── database/seeds
├── docs/
└── docker-compose.yml
```

## Rodando localmente

Pré-requisitos: Node 24+, pnpm, Docker.

```bash
cp .env.example .env
pnpm install
pnpm db:up          # sobe o Postgres
pnpm dev            # front em :3000 e api em :3333/api
```

### Testes

`pnpm test` roda os testes unitários. `pnpm --filter @gymflow/api test:e2e` (com `pnpm db:up`) usa um banco próprio, `gymflow_test`, criado automaticamente e esvaziado a cada suíte; o banco de desenvolvimento não é tocado. Para usar outro, defina `E2E_DATABASE_URL` no ambiente ou no `.env` da raiz (o ambiente tem prioridade; o nome precisa terminar em `_test`).

### Autenticação

`POST /api/auth/login` e `POST /api/auth/register` devolvem `{ user }` e gravam o JWT no cookie `gymflow_session` (`HttpOnly`, `SameSite=Lax`, `Path=/api`, `Secure` só com `NODE_ENV=production`), que expira junto com o token (`JWT_EXPIRES_IN`). O front envia o cookie com `credentials: 'include'`; o CORS só aceita a origem `WEB_URL`. `POST /api/auth/logout` (204) apaga o cookie. Clientes de API e ferramentas podem usar `Authorization: Bearer <token>` no lugar do cookie (o token é o valor do `Set-Cookie`); se os dois vierem, vale o cookie.

### Recuperar senha e e-mails (Mailpit)

`POST /api/auth/forgot-password` (`{ email }`) responde sempre 204, para não revelar quais e-mails têm conta. Se a conta existe e está ativa, envia um e-mail com o link `${WEB_URL}/redefinir-senha?token=…`, que vale 30 minutos e uma única vez (no máximo um envio por minuto para o mesmo usuário; um link novo invalida os anteriores). `POST /api/auth/reset-password` (`{ token, password }`) grava a senha nova (204) e encerra as sessões abertas antes disso; link inválido, vencido ou já usado responde 400.

Em dev, `pnpm mail:up` sobe o [Mailpit](https://mailpit.axllent.org/), que recebe o SMTP em `localhost:1025` (o padrão do `.env.example`) e mostra os e-mails em <http://localhost:8025>. Fora de produção, com `SMTP_HOST` vazio, o envio é só simulado e nada sai da máquina; em produção `SMTP_HOST` é obrigatório. No `docker compose --profile full` a API já envia para o Mailpit.

### Dados de exemplo

Com o banco vazio, `pnpm seed` cria planos, matrículas com mensalidades (pagas, pendentes e uma em atraso), fichas de treino, exercícios concluídos, aulas passadas e futuras (uma lotada) e presenças registradas. As datas são relativas ao dia em que o seed roda. Se o banco já tiver usuários, o seed não altera nada.

Senha de todos os usuários: `gymflow123`.

| Papel     | E-mails                                                                                                               |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| Admin     | `admin@gymflow.dev`                                                                                                   |
| Instrutor | `carla@gymflow.dev`, `rafael@gymflow.dev`                                                                             |
| Aluno     | `ana@gymflow.dev`, `bruno@gymflow.dev`, `carol@gymflow.dev` (matrícula suspensa), `diego@gymflow.dev` (sem matrícula) |

Stack inteira em containers:

```bash
docker compose --profile full up --build
```

### Schema do banco e migrations

O schema muda de forma diferente em cada ambiente:

- **Desenvolvimento e e2e** (`NODE_ENV` diferente de `production`): o TypeORM sincroniza as tabelas a partir das entidades (`synchronize`). Nenhuma migration é aplicada.
- **Produção** (`NODE_ENV=production`, como no `docker compose --profile full`): `synchronize` fica desligado e a API aplica as migrations pendentes ao iniciar, antes de aceitar requisições. Elas ficam registradas na tabela `migrations`. Num banco novo, a primeira inicialização cria o schema inteiro.

As migrations ficam em `api/src/database/migrations/` e são compiladas com o resto da API para `dist/`, que vai para a imagem Docker. Os comandos abaixo fazem o build e rodam a CLI do TypeORM sobre `dist/database/data-source.js`, usando o `DATABASE_URL` do ambiente ou do `.env` da raiz:

```bash
# Depois de alterar uma entidade: gera a migration comparando as entidades com o banco.
# Use um banco já migrado (não o de dev, que o synchronize mantém igual às entidades).
DATABASE_URL=postgresql://gymflow:gymflow@localhost:5432/gymflow_migrations \
  pnpm --filter @gymflow/api migration:generate src/database/migrations/NomeDaMudanca

pnpm --filter @gymflow/api migration:run     # aplica as pendentes
pnpm --filter @gymflow/api migration:revert  # desfaz a última
```

Revise o arquivo gerado e rode `pnpm format` e `pnpm lint` antes de commitar (migrations grandes podem precisar de ajuste para caber nos limites de tamanho do lint, como na inicial). Para conferir que não falta migration, rode `migration:generate` num banco recém-migrado: a saída esperada é `No changes in database schema were found`.

## Decisões e funcionalidades além do escopo

O escopo está em [`docs/escopo.txt`](docs/escopo.txt). Esta seção registra onde o projeto se afasta dele, de forma consciente.

### Banco: PostgreSQL em vez de SQLite

O item "Banco de dados" do escopo cita SQLite, mas a seção de stack pede Postgres em container, e o time decidiu seguir com **PostgreSQL** (Docker Compose em dev, serviço do CI no e2e). Motivos:

- o controle de vagas é garantido no banco (regra de concorrência do [`AGENTS.md`](AGENTS.md)): a reserva faz um `UPDATE … WHERE booked_count < capacity` numa transação, e o Postgres serializa as escritas na mesma linha, então duas reservas simultâneas nunca ocupam a última vaga juntas;
- dev, CI e produção usam o mesmo banco, então o que passa no e2e é o que roda na imagem Docker.

O TypeORM continua sendo a única camada de acesso a dados, com entidades relacionadas, seed e migrations.

### Funcionalidades extras

Nada disto é exigido pelos requisitos funcionais. Ficou no projeto porque completa fluxos que os requisitos já pedem ou reforça a segurança; tudo tem testes unitários e e2e.

| Funcionalidade                             | Onde                                                                                                  | Por que ficou                                                                                   |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Landing page com planos públicos           | front `/` (`features/landing`); `GET /api/plans` aceita requisição sem login                          | o aluno consulta os planos (RF 2) antes de se cadastrar                                         |
| Painel inicial por papel                   | front `/inicio` (`features/dashboard`) e `/admin` (visão geral)                                       | ponto de entrada com o resumo de treinos, aulas, matrículas e mensalidades                      |
| Gestão de usuários pelo admin              | front `/admin/usuarios` (`features/users`); `GET/POST/PATCH /api/users`                               | o cadastro público só cria alunos; é por aqui que se criam instrutores e se desativa uma conta  |
| Conta desativada                           | coluna `users.is_active`; `ActiveUserGuard`                                                           | o admin bloqueia o acesso sem apagar o histórico; quem está desativado recebe 401               |
| Edição do próprio perfil                   | front `/perfil` (`features/profile`); `PATCH /api/users/me`                                           | trocar nome e senha (pede a senha atual)                                                        |
| Instrutor vê frequência e treinos do aluno | front `/instrutor/alunos/[id]` (`features/instructor`); `GET /api/attendance`, `GET /api/completions` | acompanhar o aluno ao montar a ficha (RF 4)                                                     |
| Reserva só com matrícula ativa             | `BookingsService`                                                                                     | aluno sem plano ativo não ocupa vaga (RF 5 e 6)                                                 |
| Limite de tentativas de login e cadastro   | `@nestjs/throttler`, `api/src/modules/auth/auth-throttle.ts` (5 por minuto, por IP e rota)            | proteção contra força bruta; acima do limite a API responde 429                                 |
| Sessão em cookie httpOnly                  | ver [Autenticação](#autenticação)                                                                     | o token JWT não fica acessível ao JavaScript da página; `Authorization: Bearer` continua aceito |
| Migrations em produção                     | ver [Schema do banco e migrations](#schema-do-banco-e-migrations)                                     | `synchronize` não é seguro em produção; a imagem Docker aplica as migrations ao subir           |

## Padrões e fluxo de trabalho

> Regras obrigatórias de código e de processo (para pessoas e agentes de IA): [`AGENTS.md`](AGENTS.md).

- **Formatação:** Prettier único na raiz (`.prettierrc.json`) para front e api. Use `pnpm format` para formatar e `pnpm format:check` para conferir.
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`…).
- **Branches:** a `main` é protegida. Todo trabalho entra por Pull Request, e o merge só é liberado com o CI verde.
- **Agentes:** o front é implementado pelo fluxo `/implementar-front` (`.claude/skills` e `.claude/agents`). O agente `front-reviewer` revisa cada tarefa contra o `AGENTS.md`, abre a PR e faz o merge sozinho quando o CI fica verde; o merge automático é intencional.
- **CI** (`.github/workflows/ci.yml`), em toda PR para a `main`:
  - formatação, lint e checagem de tipos;
  - testes unitários e e2e da API contra um Postgres de serviço;
  - build do front e da api;
  - build das imagens Docker.
