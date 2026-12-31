using Microsoft.EntityFrameworkCore;

namespace Sams.Infrastructure.Persistence;

/// <summary>
/// Local SQLite databases were historically created with EnsureCreated and miss newer tables.
/// </summary>
public static class SqliteAssessmentStructureBootstrap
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
            CREATE TABLE IF NOT EXISTS "AssessmentSections" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_AssessmentSections" PRIMARY KEY,
                "AssessmentId" TEXT NOT NULL,
                "Title" TEXT NOT NULL,
                "Instructions" TEXT NULL,
                "SortOrder" INTEGER NOT NULL,
                CONSTRAINT "FK_AssessmentSections_Assessments_AssessmentId" FOREIGN KEY ("AssessmentId") REFERENCES "Assessments" ("Id") ON DELETE CASCADE
            );
            """,
            ct);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE INDEX IF NOT EXISTS "IX_AssessmentSections_AssessmentId_SortOrder"
            ON "AssessmentSections" ("AssessmentId", "SortOrder");
            """,
            ct);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS "AssessmentQuestions" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_AssessmentQuestions" PRIMARY KEY,
                "SectionId" TEXT NOT NULL,
                "Prompt" TEXT NOT NULL,
                "AnswerType" INTEGER NOT NULL,
                "MaxMarks" TEXT NOT NULL,
                "IsRequired" INTEGER NOT NULL,
                "SortOrder" INTEGER NOT NULL,
                CONSTRAINT "FK_AssessmentQuestions_AssessmentSections_SectionId" FOREIGN KEY ("SectionId") REFERENCES "AssessmentSections" ("Id") ON DELETE CASCADE
            );
            """,
            ct);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE INDEX IF NOT EXISTS "IX_AssessmentQuestions_SectionId_SortOrder"
            ON "AssessmentQuestions" ("SectionId", "SortOrder");
            """,
            ct);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE TABLE IF NOT EXISTS "AssessmentQuestionOptions" (
                "Id" TEXT NOT NULL CONSTRAINT "PK_AssessmentQuestionOptions" PRIMARY KEY,
                "QuestionId" TEXT NOT NULL,
                "Label" TEXT NOT NULL,
                "SortOrder" INTEGER NOT NULL,
                CONSTRAINT "FK_AssessmentQuestionOptions_AssessmentQuestions_QuestionId" FOREIGN KEY ("QuestionId") REFERENCES "AssessmentQuestions" ("Id") ON DELETE CASCADE
            );
            """,
            ct);

        await db.Database.ExecuteSqlRawAsync(
            """
            CREATE INDEX IF NOT EXISTS "IX_AssessmentQuestionOptions_QuestionId_SortOrder"
            ON "AssessmentQuestionOptions" ("QuestionId", "SortOrder");
            """,
            ct);
    }
}