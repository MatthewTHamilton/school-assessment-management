using Microsoft.EntityFrameworkCore;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence;

public static class ReferenceDataSeeder
{
    public static async Task SeedAsync(SamsDbContext db, CancellationToken cancellationToken = default)
    {
        if (!await db.AcademicYears.AnyAsync(cancellationToken))
        {
            db.AcademicYears.AddRange(
                new AcademicYear { Year = 2026 },
                new AcademicYear { Year = 2027 },
                new AcademicYear { Year = 2028 });
        }

        if (!await db.Grades.AnyAsync(cancellationToken))
        {
            db.Grades.AddRange(
                new Grade { Level = 8, DisplayName = "Grade 8" },
                new Grade { Level = 9, DisplayName = "Grade 9" },
                new Grade { Level = 10, DisplayName = "Grade 10" },
                new Grade { Level = 11, DisplayName = "Grade 11" },
                new Grade { Level = 12, DisplayName = "Grade 12" });
        }

        if (!await db.Subjects.AnyAsync(cancellationToken))
        {
            db.Subjects.AddRange(
                new Subject { Name = "Information Technology", Code = "IT" },
                new Subject { Name = "Computer Applications Technology", Code = "CAT" },
                new Subject { Name = "Mathematics", Code = "MATH" },
                new Subject { Name = "English Home Language", Code = "ENG" });
        }

        if (!await db.AssessmentTypes.AnyAsync(cancellationToken))
        {
            db.AssessmentTypes.AddRange(
                new AssessmentType { Name = "Test" },
                new AssessmentType { Name = "Exam" },
                new AssessmentType { Name = "Practical" },
                new AssessmentType { Name = "PAT" },
                new AssessmentType { Name = "Assignment" });
        }

        await db.SaveChangesAsync(cancellationToken);
    }
}