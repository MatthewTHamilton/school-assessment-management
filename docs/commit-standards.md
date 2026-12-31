# Commit standards

These rules keep the public Git history suitable for employers and portfolios.

## Message content

- Use **Conventional Commits**: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, etc.
- Write messages in **your own voice** — describe the product change, not the tool that helped.
- **Do not** include in the subject or body:
  - Product names: Cursor, Grok, Grok Build, Composer, Copilot, ChatGPT, etc.
  - Lines like `Co-authored-by:` / `Generated with` / `Assisted-by` that reference AI tooling
  - Internal agent or session IDs

Good: `feat(auth): add role-based permissions for teachers and students`  
Avoid: `feat(auth): add roles (Cursor agent)`

## Author identity

Commits should show **your** name and email on GitHub, not a placeholder or vendor.

One-time setup in this repo (run yourself; do not commit credentials):

```bash
git config user.name "Matthew Hamilton"
git config user.email "MatthewTHamilton@users.noreply.github.com"
```

Use your preferred email if it is already verified on GitHub. Check what GitHub displays under **Settings → Emails**.

Earlier commits may show `SAMS Portfolio <sams-dev@localhost>` from local scaffolding. New commits after the config above will use your identity.

## Optional: commit-msg hook

To block accidental AI tool references before a commit lands locally:

```powershell
.\scripts\install-git-hooks.ps1
```

This sets `core.hooksPath` **only for this repository** to `scripts/git-hooks`.

## Rewriting old commits

Public history on `main` should not be force-pushed without a deliberate plan. If you ever need to fix authors or messages on unpushed work, see `COMMIT_HISTORY.md`.