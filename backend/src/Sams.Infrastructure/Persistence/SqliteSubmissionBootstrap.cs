using Microsoft.EntityFrameworkCore;

namespace Sams.Infrastructure.Persistence;

public static class SqliteSubmissionBootstrap
{
    public static async Task EnsureAsync(SamsDbContext db, CancellationToken ct = default)
    {
        if (!string.Equals(
                db.Database.ProviderName,
                "Microsoft.EntityFrameworkCore.Sqlite",
                StringComparison.Ordinal))
        {
            return;
        }

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS "AssessmentSubmissions" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_AssessmentSubmissions" PRIMARY KEY,
                "AssessmentAssignmentId" TEXT NOT NULL,
                "LearnerId" TEXT NOT NULL,
                "Status" INTEGER NOT NULL,
                "UpdatedAtUtc" TEXT NOT NULL,
                "SubmittedAtUtc" TEXT NULL,
                CONSTRAINT "FK_AssessmentSubmissions_AssessmentAssignments_AssessmentAssignmentId" FOREIGN KEY ("AssessmentAssignmentId") REFERENCES "AssessmentAssignments" ("Id") ON DELETE CASCADE,
                CONSTRAINT "FK_AssessmentSubmissions_Learners_LearnerId" FOREIGN KEY ("LearnerId") REFERENCES "Learners" ("Id") ON DELETE CASCADE
            );
            """,
            ct);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS "IX_AssessmentSubmissions_AssessmentAssignmentId_LearnerId"
            ON "AssessmentSubmissions" ("AssessmentAssignmentId", "LearnerId");
            """,
            ct);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS "AssessmentAnswers" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_AssessmentAnswers" PRIMARY KEY,
                "SubmissionId" TEXT NOT NULL,
                "QuestionId" TEXT NOT NULL,
                "TextValue" TEXT NULL,
                "NumericValue" TEXT NULL,
                "BooleanValue" INTEGER NULL,
                "SelectedOptionId" TEXT NULL,
                "UpdatedAtUtc" TEXT NOT NULL,
                CONSTRAINT "FK_AssessmentAnswers_AssessmentSubmissions_SubmissionId" FOREIGN KEY ("SubmissionId") REFERENCES "AssessmentSubmissions" ("Id") ON DELETE CASCADE,
                CONSTRAINT "FK_AssessmentAnswers_AssessmentQuestions_QuestionId" FOREIGN KEY ("QuestionId") REFERENCES "AssessmentQuestions" ("Id") ON DELETE RESTRICT,
                CONSTRAINT "FK_AssessmentAnswers_AssessmentQuestionOptions_SelectedOptionId" FOREIGN KEY ("SelectedOptionId") REFERENCES "AssessmentQuestionOptions" ("Id") ON DELETE RESTRICT
            );
            """,
            ct);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS "IX_AssessmentAnswers_SubmissionId_QuestionId"
            ON "AssessmentAnswers" ("SubmissionId", "QuestionId");
            """,
            ct);
    }
}