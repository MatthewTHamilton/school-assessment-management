# Architecture

Layered monolith:

- **Sams.Api** — HTTP controllers, DTOs, application services, cross-cutting (CORS, Swagger, Problem Details).
- **Sams.Domain** — entities, enums, pure rules (e.g. assignment compatibility).
- **Sams.Infrastructure** — EF Core `DbContext`, fluent configurations, migrations, reference seed.

The Angular app uses feature folders, typed HTTP services, and a global error interceptor.

Authentication is planned (nullable `TeacherId` on `SchoolClass`); MVP runs without accounts for local use.