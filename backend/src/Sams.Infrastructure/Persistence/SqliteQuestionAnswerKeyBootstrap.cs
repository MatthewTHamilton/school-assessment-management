using Microsoft.EntityFrameworkCore;

namespace Sams.Infrastructure.Persistence;

/// <summary>
/// Adds answer-key columns to SQLite dev databases created before model-answer support.
/// </summary>
public static class SqliteQuestionAnswerKeyBootstrap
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

        await EnsureColumnAsync(
            db,
            "AssessmentQuestions",
            "ModelAnswer",
            "TEXT NULL",
            ct);
        await EnsureColumnAsync(
            db,
            "AssessmentQuestionOptions",
            "IsCorrect",
            "INTEGER NOT NULL DEFAULT 0",
            ct);
    }

    private static async Task EnsureColumnAsync(
        SamsDbContext db,
        string table,
        string column,
        string definition,
        CancellationToken ct)
    {
        var connection = db.Database.GetDbConnection();
        await connection.OpenAsync(ct);
        try
        {
            await using var check = connection.CreateCommand();
            check.CommandText = $"SELECT COUNT(*) FROM pragma_table_info('{table}') WHERE name = '{column}'";
            var exists = Convert.ToInt64(await check.ExecuteScalarAsync(ct)) > 0;
            if (exists)
            {
                return;
            }

            // table/column are fixed literals from callers only — not user input
#pragma warning disable EF1002
            await db.Database.ExecuteSqlRawAsync(
                $"ALTER TABLE \"{table}\" ADD COLUMN \"{column}\" {definition}",
                ct);
#pragma warning restore EF1002
        }
        finally
        {
            await connection.CloseAsync();
        }
    }
}