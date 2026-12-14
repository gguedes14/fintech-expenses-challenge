# Fintech Expenses: Gestão Financeira Corporativa

Plataforma interna para registrar e acompanhar movimentações financeiras (entradas e saídas) por categoria. API em **NestJS** e interface em **React**, com TypeScript.

|                |                                                                               |
| -------------- | ----------------------------------------------------------------------------- |
| Repositório    | `https://github.com/gguedes14/fintech-expenses-challenge`                     |
| Front (deploy) | `https://fintech-expenses-challenge-production-5dd2f1fb.up.railway.app/login` |
| API (deploy)   | `https://fintech-expenses-challenge-production-5dd2f1fb.up.railway.app`       |

**Usuário de teste (seed):**

| E-mail             | Senha       |
| ------------------ | ----------- |
| `demo@fintech.com` | `Senha@123` |

- Usuário disponibilizado também em produção

## Stack

- **Backend:** NestJS, TypeScript (strict), Prisma, PostgreSQL, JWT (`@nestjs/jwt`), class-validator / class-transformer, Jest
- **Frontend:** React 18+, TypeScript, Vite, React Router, Axios, TanStack React Query, react-hot-toast

## Estrutura do repositório

```
.
├── src/            # API NestJS (módulos: auth, users, categories, transactions, dashboard)
├── prisma/         # schema, migrations e seed
├── test/           # testes unitários
└── view/           # aplicação React
```

## Pré-requisitos

- Node.js 20+
- PostgreSQL 14+ (local, hospedado ou via Docker)
- npm

## Como rodar localmente

### 1. Banco de dados

Com docker-compose:

```bash
cd infra/
docker compose up
```

### 2. Backend

```bash
npm install
cp .env.example .env
```

Variáveis do `.env`:

```dotenv
PORT=2500
DATABASE_URL="postgresql://postgres:postgres@localhost:5432"
JWT_SECRET="troque-por-um-segredo-forte"
JWT_EXPIRES_IN=86400
```

`VIEW_URL` e `VIEW_PORT` definem a origem liberada no CORS (o endereço do front). Em produção, use a URL do front sem barra no final e deixe `VIEW_PORT` vazia.

Migrations, client e seed:

```bash
npx prisma migrate deploy
npx prisma generate
npx prisma db seed
```

Em desenvolvimento, `npx prisma migrate dev` também cria novas migrations. O seed é idempotente: pode rodar mais de uma vez sem duplicar dados.

Iniciar o servidor:

```bash
npm run start:dev
```

API sobe em `http://localhost:2500`.

### 3. Frontend

```bash
cd view
npm install
cp .env.example .env
```

Variáveis do `view/.env`:

```dotenv
VITE_API_URL=http://localhost:2500
VITE_TOKEN_KEY=access_token
```

Iniciar:

```bash
npm run dev
```

O front-end abre em `http://localhost:5173`. Entre com o usuário de teste acima.

## Testes

```bash
npm run test
```

Testes unitários (Jest) de repositories e services de categorias, transações e dashboard, além do guard de autenticação. Os repositories são testados com o Prisma mockado, e os services com os repositories mockados. Cobrem as regras de negócio: autorização por usuário, validação de categoria, período inválido, cálculo do saldo e do ranking.

## API

Todas as rotas, exceto as de `/auth`, exigem `Authorization: Bearer <token>`.

| Método | Rota                       | Descrição                                 |
| ------ | -------------------------- | ----------------------------------------- |
| POST   | `/users/create`            | Cadastro (nome, e-mail, senha)            |
| POST   | `/auth/login`              | Login, retorna `{ accessToken }`          |
| GET    | `/categories`              | Lista as categorias do usuário            |
| GET    | `/categories/:id`          | Busca uma categoria                       |
| POST   | `/categories/create`       | Cria categoria                            |
| PATCH  | `/categories/update/:id`   | Edita categoria                           |
| DELETE | `/categories/delete/:id`   | Exclui categoria                          |
| GET    | `/transactions/create`     | Lista paginada com filtros                |
| GET    | `/transactions/:id`        | Busca uma transação                       |
| POST   | `/transactions/create`     | Cria transação                            |
| PATCH  | `/transactions/update/:id` | Edita transação                           |
| DELETE | `/transactions/delete/:id` | Exclui transação (204)                    |
| GET    | `/dashboard`               | Saldo, totais e top 3 categorias de saída |

**Filtros de `/transactions`:** `page`, `limit` (máx. 100), `type` (`INCOME` ou `EXPENSE`), `categoryId`, `startDate`, `endDate` (formato `YYYY-MM-DD`).

**Filtros de `/dashboard`:** `startDate` e `endDate`, ambos opcionais.

**Formato de erro (padronizado por um filtro global):**

```json
{
  "statusCode": 404,
  "message": "Transaction not found",
  "error": "Not Found",
  "path": "/transactions/...",
  "timestamp": "2026-12-12T04:10:00.000Z"
}
```

**Formato da listagem paginada:**

```json
{ "items": [], "total": 25, "page": 1, "limit": 10, "totalPages": 3 }
```

## Decisões técnicas

### Backend

- **Módulo por domínio** (`auth`, `users`, `categories`, `transactions`, `dashboard`), cada um com a sua responsabilidade e exportando só o que os outros precisam (por exemplo, `CategoriesService` é usado pelo módulo de transações).
- **Camadas Controller → Service → Repository.** O controller só trata HTTP, o service guarda as regras de negócio e o repository só faz queries. Isso mantém as regras testáveis sem banco, mockando o repository.
- **Prisma + PostgreSQL**, pela tipagem gerada a partir do schema e pelo fluxo simples de migrations.
- **Autorização por dono do recurso.** O `userId` vem sempre do token (nunca da URL ou do body), e toda query filtra por ele. Recurso de outro usuário responde **404**, igual a um inexistente, para não revelar que o id existe.
- **Dinheiro como `Decimal(12, 2)`**, nunca ponto flutuante. O valor é sempre positivo e o sinal vem do tipo (`INCOME` ou `EXPENSE`). Na API o valor sai como **string**, e a soma do dashboard usa `Decimal`.
- **Datas** em coluna `@db.Date` (a transação é "do dia X", sem hora), o que evita problemas de fuso no filtro por período.
- **Soft delete** em transações e categorias (`deletedAt`), preservando o histórico financeiro. Todas as leituras filtram `deletedAt: null`.
- **Nome de categoria único por usuário**, sem diferenciar maiúsculas e considerando só as categorias ativas.
- **Dashboard calculado no banco** (`groupBy` com soma), não no front nem em memória. O **saldo** considera todo o histórico, e **entradas, saídas e ranking** respeitam o período informado.
- **Validação e segurança:** `ValidationPipe` global (`whitelist` e `transform`), senha com hash (bcrypt), `helmet`, CORS restrito à origem do front, e filtro global de exceções (inclusive erros conhecidos do Prisma).

### Frontend: gerenciamento de estado

Escolha: **React Query (dados do servidor) + Context API (sessão)**.

- Quase todo o estado do app é **dado que vem da API** (categorias, transações, dashboard). O React Query já resolve cache, loading, erro, paginação e atualização depois de alterações (`invalidateQueries`), sem escrever reducers nem `useEffect` de busca.
- O único estado global "de verdade" é a **sessão** (token e logout), pequeno o bastante para um Context simples.
- Alterações em transações invalidam também o cache do dashboard, então os números ficam sempre consistentes.
- Formulários usam `useState` local, porque são poucos campos.

Outras decisões do front: Axios com um interceptor que injeta o token; componentes pequenos e reutilizáveis (`TransactionForm`, `Pagination`, `StatCard`...); valores monetários formatados com `Intl.NumberFormat` e datas exibidas em UTC, para o dia não "andar" no fuso do Brasil.

## Limitações conhecidas e próximos passos

- **Token no `localStorage`:** simples para o MVP, mas exposto a XSS. O ideal seria cookie `httpOnly` com refresh token.
- **Sem refresh token:** com o token expirado, o usuário precisa entrar de novo.
- **Unicidade do nome de categoria** é checada no service. Sem um índice parcial no banco, duas requisições simultâneas poderiam duplicar um nome.
- **Sem testes no front** e sem testes e2e no back-end.

## Deploy
