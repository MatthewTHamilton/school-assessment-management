# Commit history map

Logical order for reviewing this portfolio monorepo:

1. `chore: scaffold monorepo with Docker and metadata`
2. `feat(domain): add entities and assignment compatibility rules`
3. `feat(infra): add EF Core persistence, configurations, and migration`
4. `feat(api): add REST API, services, and Problem Details errors`
5. `test(api): add integration tests with SQLite test host`
6. `chore(web): add Angular 22 project configuration`
7. `feat(web): add app shell, shared UI, models, and API clients`
8. `feat(web): add class, learner, assessment, and mark features`
9. `docs: add architecture notes, ADR, and GitHub Actions CI`
10. `chore(api): enable SQLite for local development without Docker`
11. `feat(web): add dark mode and accent colour palettes`
12. `chore: add script to finish layered git history on PowerShell 5`

**Note:** Early commits may use `SAMS Portfolio <sams-dev@localhost>`. For new work, set your GitHub author (repo-local only):

```bash
git config user.name "Matthew Hamilton"
git config user.email "MatthewTHamilton@users.noreply.github.com"
```

**Commit hygiene:** No Cursor/Grok (or similar) in messages or `Co-authored-by` lines. See [docs/commit-standards.md](docs/commit-standards.md). Optional: `.\scripts\install-git-hooks.ps1`.

To rewrite authors on all commits (only if you accept rewriting shared history): `git filter-repo` or an interactive rebase from root — not required for new commits going forward.