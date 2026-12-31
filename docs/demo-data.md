# Demo data (local testing)

Fictional learners and classes for trying admin, teacher, and student roles. **Do not use real learner PII.**

## Seed script

With the API running on port 5133:

```powershell
.\scripts\seed-demo-data.ps1
```

Skips if learners/classes already exist. Reset SQLite with a fresh `sams-dev.db` to reseed from scratch.

## Accounts

| Role    | Email                    | Password      |
|---------|--------------------------|---------------|
| Admin   | `admin@sams.local`       | `Admin123!`   |
| Teacher | `teacher@sams.local`     | `Teacher123!` |
| Student | `nandi.student@sams.local` | `Student123!` |

## Teacher assignment

Each class has an assigned **teacher** (`teacher@sams.local` for demo classes). Teachers only see and manage classes assigned to them; admins see all classes and pick the teacher when creating or editing a class.

Existing classes with no teacher assigned are admin-only until an admin sets a teacher on the class edit form.

## Sample classes

- **Grade 10 IT A** (2026) — five Grade 10 learners
- **Grade 11 CAT B** (2026) — three Grade 11 learners
- **Grade 10 IT B** (2027) — Nandi and Liam also enrolled

Learners use student numbers such as `STU-G10-001` … `STU-G12-002`.