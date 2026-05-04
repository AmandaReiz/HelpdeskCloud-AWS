# Sistema de Chamados de TI

Projeto full stack para portfolio com:

- Frontend em Next.js
- Backend em Spring Boot
- PostgreSQL
- Docker
- JWT, Swagger, testes e CI/CD
- Deploy alvo em AWS (ECS + RDS + S3/CloudFront)

## Estrutura

```text
.
|-- backend/      # API Spring Boot
|-- frontend/     # App Next.js
`-- docker-compose.yml  # PostgreSQL local
```

## Arquitetura

```mermaid
flowchart LR
    U["Usuario"] --> F["Frontend (Next.js)"]
    F -->|HTTP + JWT| B["Backend API (Spring Boot)"]
    B -->|JPA| D["PostgreSQL"]
    B -->|Flyway| M["Migrations SQL"]
    B --> S["Swagger/OpenAPI"]
    C["GitHub Actions (CI)"] --> T["Testes Backend + Lint/Build Frontend"]
```

Fluxo principal:
- o usuario faz login no frontend
- o backend valida credenciais e devolve token JWT
- o frontend usa o token para CRUD de chamados na API
- a API persiste os dados no PostgreSQL

## Progresso (Dia 1 ao Dia 7)

- Dia 1: setup base (monorepo + Next.js + Spring Boot + PostgreSQL + Flyway)
- Dia 2: backend foundation (entidades, repositorios, servicos e migrations)
- Dia 3: login real com JWT
- Dia 4: CRUD completo de chamados na API
- Dia 5: Swagger + testes de integracao
- Dia 6: frontend conectado na API com dashboard, login, criacao, edicao e exclusao de chamados
- Dia 7: CI/CD base com GitHub Actions (testes backend + lint/build frontend)

## Credenciais de dev

- Email: `amanda@helpdesk.local`
- Senha: `dev-password`

## Como rodar localmente

### 1) Subir o banco

```bash
docker compose up -d
```

### 2) Rodar backend

```bash
cd backend
./mvnw spring-boot:run
```

No Windows PowerShell:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

### 3) Rodar frontend

Em outro terminal:

```bash
cd frontend
npm run dev
```

Acesse:

- Frontend: `http://localhost:3000`
- Swagger: `http://localhost:8080/swagger-ui/index.html`

## Variaveis de ambiente

Copie `.env.example` para `.env` na raiz e ajuste se necessario.
