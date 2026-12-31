using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Common;
using Sams.Api.Models.SchoolClasses;
using Sams.Domain.Entities;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class SchoolClassService(SamsDbContext db)
{
    public async Task<PagedResult<SchoolClassSummaryDto>> ListAsync(
        int? academicYearId,
        bool includeArchived,
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = db.SchoolClasses.AsNoTracking()
            .Include(c => c.AcademicYear)
            .Include(c => c.Grade)
            .Include(c => c.Subject)
            .AsQueryable();

        if (!includeArchived)
        {
            query = query.Where(c => !c.IsArchived);
        }

        if (academicYearId is int yearId)
        {
            query = query.Where(c => c.AcademicYearId == yearId);
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(c => c.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(c => new SchoolClassSummaryDto(
                c.Id,
                c.Name,
                c.AcademicYear.Year,
                c.Grade.DisplayName,
                c.Subject.Name,
                c.IsArchived))
            .ToListAsync(ct);

        return new PagedResult<SchoolClassSummaryDto>(items, total);
    }

    public async Task<SchoolClassDetailDto> GetAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.SchoolClasses.AsNoTracking()
            .Include(c => c.AcademicYear)
            .Include(c => c.Grade)
            .Include(c => c.Subject)
            .FirstOrDefaultAsync(c => c.Id == id, ct);

        if (entity is null)
        {
            throw new NotFoundException("School class not found.");
        }

        return MapDetail(entity);
    }

    public async Task<SchoolClassDetailDto> CreateAsync(CreateSchoolClassRequest request, CancellationToken ct = default)
    {
        await ValidateForeignKeysAsync(request.AcademicYearId, request.GradeId, request.SubjectId, ct);

        var entity = new SchoolClass
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            AcademicYearId = request.AcademicYearId,
            GradeId = request.GradeId,
            SubjectId = request.SubjectId,
        };

        db.SchoolClasses.Add(entity);
        await db.SaveChangesAsync(ct);

        return await GetAsync(entity.Id, ct);
    }

    public async Task<SchoolClassDetailDto> UpdateAsync(Guid id, UpdateSchoolClassRequest request, CancellationToken ct = default)
    {
        var entity = await db.SchoolClasses.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException("School class not found.");

        await ValidateForeignKeysAsync(request.AcademicYearId, request.GradeId, request.SubjectId, ct);

        entity.Name = request.Name.Trim();
        entity.AcademicYearId = request.AcademicYearId;
        entity.GradeId = request.GradeId;
        entity.SubjectId = request.SubjectId;

        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task ArchiveAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.SchoolClasses.FirstOrDefaultAsync(c => c.Id == id, ct)
            ?? throw new NotFoundException("School class not found.");

        entity.IsArchived = true;
        await db.SaveChangesAsync(ct);
    }

    private static SchoolClassDetailDto MapDetail(SchoolClass entity) =>
        new(
            entity.Id,
            entity.Name,
            entity.AcademicYearId,
            entity.AcademicYear.Year,
            entity.GradeId,
            entity.Grade.DisplayName,
            entity.SubjectId,
            entity.Subject.Name,
            entity.IsArchived);

    private async Task ValidateForeignKeysAsync(int academicYearId, int gradeId, int subjectId, CancellationToken ct)
    {
        if (!await db.AcademicYears.AnyAsync(y => y.Id == academicYearId, ct))
        {
            throw new ApiException("Invalid academic year.", errors: new Dictionary<string, string[]>
            {
                ["academicYearId"] = ["Academic year does not exist."],
            });
        }

        if (!await db.Grades.AnyAsync(g => g.Id == gradeId, ct))
        {
            throw new ApiException("Invalid grade.", errors: new Dictionary<string, string[]>
            {
                ["gradeId"] = ["Grade does not exist."],
            });
        }

        if (!await db.Subjects.AnyAsync(s => s.Id == subjectId, ct))
        {
            throw new ApiException("Invalid subject.", errors: new Dictionary<string, string[]>
            {
                ["subjectId"] = ["Subject does not exist."],
            });
        }
    }
}