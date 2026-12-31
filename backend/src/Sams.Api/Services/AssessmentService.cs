using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Assessments;
using Sams.Api.Models.Common;
using Sams.Domain.Entities;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class AssessmentService(SamsDbContext db)
{
    public async Task<PagedResult<AssessmentSummaryDto>> ListAsync(
        int? subjectId,
        int? gradeId,
        int? assessmentTypeId,
        string? search,
        bool includeArchived,
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = db.Assessments.AsNoTracking()
            .Include(a => a.Subject)
            .Include(a => a.Grade)
            .Include(a => a.AssessmentType)
            .AsQueryable();

        if (!includeArchived)
        {
            query = query.Where(a => !a.IsArchived);
        }

        if (subjectId is int sid)
        {
            query = query.Where(a => a.SubjectId == sid);
        }

        if (gradeId is int gid)
        {
            query = query.Where(a => a.GradeId == gid);
        }

        if (assessmentTypeId is int tid)
        {
            query = query.Where(a => a.AssessmentTypeId == tid);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(a => a.Name.ToLower().Contains(term));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(a => a.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(a => new AssessmentSummaryDto(
                a.Id,
                a.Name,
                a.Subject.Name,
                a.Grade.DisplayName,
                a.AssessmentType.Name,
                a.MaxMarks,
                a.IsArchived))
            .ToListAsync(ct);

        return new PagedResult<AssessmentSummaryDto>(items, total);
    }

    public async Task<AssessmentDetailDto> GetAsync(Guid id, CancellationToken ct = default)
    {
        var assessment = await db.Assessments.AsNoTracking()
            .Include(a => a.Subject)
            .Include(a => a.Grade)
            .Include(a => a.AssessmentType)
            .FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment not found.");

        return MapDetail(assessment);
    }

    public async Task<AssessmentDetailDto> CreateAsync(CreateAssessmentRequest request, CancellationToken ct = default)
    {
        ValidateMaxMarks(request.MaxMarks);
        await ValidateForeignKeysAsync(request.SubjectId, request.GradeId, request.AssessmentTypeId, ct);

        var entity = new Assessment
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            SubjectId = request.SubjectId,
            GradeId = request.GradeId,
            AssessmentTypeId = request.AssessmentTypeId,
            MaxMarks = request.MaxMarks,
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
        };

        db.Assessments.Add(entity);
        await db.SaveChangesAsync(ct);
        return await GetAsync(entity.Id, ct);
    }

    public async Task<AssessmentDetailDto> UpdateAsync(Guid id, UpdateAssessmentRequest request, CancellationToken ct = default)
    {
        ValidateMaxMarks(request.MaxMarks);
        await ValidateForeignKeysAsync(request.SubjectId, request.GradeId, request.AssessmentTypeId, ct);

        var entity = await db.Assessments.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment not found.");

        var hasMarks = await db.Marks.AnyAsync(
            m => m.AssessmentAssignment.AssessmentId == id,
            ct);

        if (hasMarks && (entity.MaxMarks != request.MaxMarks || entity.GradeId != request.GradeId || entity.SubjectId != request.SubjectId))
        {
            throw new ApiException(
                "Cannot change grade, subject, or max marks after marks have been captured.");
        }

        entity.Name = request.Name.Trim();
        entity.SubjectId = request.SubjectId;
        entity.GradeId = request.GradeId;
        entity.AssessmentTypeId = request.AssessmentTypeId;
        entity.MaxMarks = request.MaxMarks;
        entity.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();

        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task<AssessmentDetailDto> DuplicateAsync(Guid id, CancellationToken ct = default)
    {
        var source = await db.Assessments.AsNoTracking().FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment not found.");

        var copy = new Assessment
        {
            Id = Guid.NewGuid(),
            Name = $"{source.Name} (Copy)",
            SubjectId = source.SubjectId,
            GradeId = source.GradeId,
            AssessmentTypeId = source.AssessmentTypeId,
            MaxMarks = source.MaxMarks,
            Description = source.Description,
            SourceAssessmentId = source.Id,
        };

        db.Assessments.Add(copy);
        await db.SaveChangesAsync(ct);
        return await GetAsync(copy.Id, ct);
    }

    public async Task ArchiveAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Assessments.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment not found.");

        entity.IsArchived = true;
        await db.SaveChangesAsync(ct);
    }

    private static AssessmentDetailDto MapDetail(Assessment a) =>
        new(
            a.Id,
            a.Name,
            a.SubjectId,
            a.Subject.Name,
            a.GradeId,
            a.Grade.DisplayName,
            a.AssessmentTypeId,
            a.AssessmentType.Name,
            a.MaxMarks,
            a.Description,
            a.IsArchived,
            a.SourceAssessmentId);

    private static void ValidateMaxMarks(decimal maxMarks)
    {
        if (maxMarks <= 0)
        {
            throw new ApiException("Max marks must be greater than zero.", errors: new Dictionary<string, string[]>
            {
                ["maxMarks"] = ["Max marks must be greater than zero."],
            });
        }
    }

    private async Task ValidateForeignKeysAsync(int subjectId, int gradeId, int assessmentTypeId, CancellationToken ct)
    {
        if (!await db.Subjects.AnyAsync(s => s.Id == subjectId, ct))
        {
            throw new ApiException("Invalid subject.");
        }

        if (!await db.Grades.AnyAsync(g => g.Id == gradeId, ct))
        {
            throw new ApiException("Invalid grade.");
        }

        if (!await db.AssessmentTypes.AnyAsync(t => t.Id == assessmentTypeId, ct))
        {
            throw new ApiException("Invalid assessment type.");
        }
    }
}