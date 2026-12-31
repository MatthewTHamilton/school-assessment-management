# REST API

Base path: `/api/v1`

Interactive docs: Swagger UI when running the API in Development.

Major resources:

| Area | Endpoints |
|------|-----------|
| Reference | `GET /academic-years`, `/grades`, `/subjects`, `/assessment-types` |
| Classes | `GET/POST/PUT /school-classes`, `POST /school-classes/{id}/archive` |
| Learners | `GET/POST/PUT /learners`, `POST /learners/{id}/archive` |
| Enrolments | `GET/POST /school-classes/{id}/learners`, `POST/DELETE .../enrolments` |
| Assessments | CRUD + duplicate + archive on `/assessments` |
| Assignments | `POST /assessment-assignments`, list per class |
| Marks | `GET/PUT /assessment-assignments/{id}/marks` |

Errors use `application/problem+json`.