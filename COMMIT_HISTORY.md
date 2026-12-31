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

**Note:** Commits use a local author (`SAMS Portfolio <sams-dev@localhost>`) until you set your own identity. Before pushing, run:

```bash
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

To rewrite authors on all commits: `git rebase -i --root` and use `exec` with `git commit --amend --reset-author`, or use `git filter-repo` / GitHub’s **Squash** only if you prefer a single commit on push (not required).