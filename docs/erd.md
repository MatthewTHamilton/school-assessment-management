# Data model (summary)

- **Learner** — canonical identity; many **ClassEnrolment** rows.
- **SchoolClass** — scoped to **AcademicYear**, **Grade**, **Subject**.
- **Assessment** — reusable definition; **AssessmentAssignment** links to a class with **MaxMarksSnapshot**.
- **Mark** — one row per learner per assignment; nullable **Score** = missing mark.

See Fluent API configurations under `backend/src/Sams.Infrastructure/Persistence/Configurations/`.