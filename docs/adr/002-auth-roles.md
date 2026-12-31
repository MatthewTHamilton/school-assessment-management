# ADR 002: JWT authentication and role-based permissions

## Status

Accepted

## Context

SAMS must support **Admin**, **Teacher**, and **Student** accounts with separate **view** and **edit** capabilities per area (classes, learners, assessments, assignments, marks).

## Decision

- **ASP.NET Core Identity** with `ApplicationUser` (`Role`, optional `LearnerId` for students).
- **JWT bearer** tokens; permission claims issued at login (`classes.view`, `classes.edit`, …).
- **Roles map to permission sets** in `AppPermissions.ForRole` (admins all; teachers class **view** only for assigned classes via API scoping, plus assessments/assignments/marks edit and learner view; students assignments view and marks view/edit for own row only).
- **API authorization** uses the current role’s permission set from `ForRole`, not stale JWT permission claims alone.
- **API** endpoints protected with `[Authorize(Policy = …)]`; **Angular** route guards and nav visibility mirror the same permission strings.
- **Admin** creates users via `POST /api/v1/users` and deletes them via `DELETE /api/v1/users/{id}` (`users.delete` permission; admins only).

## Consequences

- Delete or recreate SQLite `sams-dev.db` after pulling this change (new Identity tables).
- Default dev admin: `admin@sams.local` / `Admin123!` (seeded once per empty user store).
- Student accounts require an existing learner link.