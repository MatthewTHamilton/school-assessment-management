using Microsoft.EntityFrameworkCore;
using Sams.Api.Models.Reference;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class ReferenceDataService(SamsDbContext db)
{
    public async Task<IReadOnlyList<AcademicYearDto>> GetAcademicYearsAsync(CancellationToken ct = default) =>
        await db.AcademicYears
            .AsNoTracking()
            .OrderBy(y => y.Year)
            .Select(y => new AcademicYearDto(y.Id, y.Year, y.IsArchived))
            .ToListAsync(ct);

    public async Task<IReadOnlyList<GradeDto>> GetGradesAsync(CancellationToken ct = default) =>
        await db.Grades
            .AsNoTracking()
            .OrderBy(g => g.Level)
            .Select(g => new GradeDto(g.Id, g.Level, g.DisplayName))
            .ToListAsync(ct);

    public async Task<IReadOnlyList<SubjectDto>> GetSubjectsAsync(CancellationToken ct = default) =>
        await db.Subjects
            .AsNoTracking()
            .OrderBy(s => s.Name)
            .Select(s => new SubjectDto(s.Id, s.Name, s.Code))
            .ToListAsync(ct);

    public async Task<IReadOnlyList<AssessmentTypeDto>> GetAssessmentTypesAsync(CancellationToken ct = default) =>
        await db.AssessmentTypes
            .AsNoTracking()
            .OrderBy(t => t.Name)
            .Select(t => new AssessmentTypeDto(t.Id, t.Name))
            .ToListAsync(ct);
}