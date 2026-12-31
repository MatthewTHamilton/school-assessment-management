# School Assessment Management System (SAMS)

Monorepo portfolio project for managing classes, learners, assessments, assignments, and marks.

## Stack

- **Frontend:** Angular 22, TypeScript, SCSS
- **Backend:** ASP.NET Core 9 Web API, C#
- **Database:** PostgreSQL
- **ORM:** Entity Framework Core

## Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/download)
- [Node.js 22+](https://nodejs.org/)
- [Docker](https://www.docker.com/) (for local PostgreSQL)

## Local development

### 1. Start PostgreSQL

```bash
docker compose up -d
```

### 2. Run the API

```bash
cd backend/src/Sams.Api
dotnet run
```

API: `http://localhost:5133`  
Swagger (Development): `http://localhost:5133/swagger`  
Health: `http://localhost:5133/health`

Migrations and reference seed data run automatically on startup.

### 3. Run the Angular app

```bash
cd frontend
npm install
npm start
```

App: `http://localhost:4200` (proxies `/api` to the backend).

## Tests

```bash
dotnet test
cd frontend && npm test
```

## Milestone 1 — Classes

You can create a class (e.g. **Grade 10 IT A**, Grade 10, Information Technology, 2027), list it, and open the detail view. Data persists in PostgreSQL.

## Documentation

- [Architecture](docs/architecture.md)
- [ERD notes](docs/erd.md)
- [API overview](docs/api.md)
- [ADRs](docs/adr/)
- [Commit standards](docs/commit-standards.md) (portfolio-friendly messages and author)
- [Demo data](docs/demo-data.md) (local test learners, classes, and accounts)

## License

MIT — see [LICENSE](LICENSE).