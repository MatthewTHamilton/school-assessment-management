# ADR 001: Single-school MVP and nullable TeacherId

## Status

Accepted

## Context

The first release targets one teacher on a local workstation. Multi-teacher support is a later requirement.

## Decision

- No authentication in MVP.
- `SchoolClass.TeacherId` is nullable to allow future row-level filtering without a schema migration.
- Fictional learner data only during development and demos.

## Consequences

Before sharing the app with another teacher in production, add ASP.NET Core Identity + JWT and enforce `TeacherId` on queries and commands.