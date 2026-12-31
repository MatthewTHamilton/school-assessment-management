using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Common;
using Sams.Api.Models.Learners;
using Sams.Domain.Entities;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class LearnerService(SamsDbContext db)
{
    public async Task<PagedResult<LearnerSummaryDto>> ListAsync(
        string? search,
        bool includeArchived,
        int page,
        int pageSize,
        CancellationToken ct = default)
    {
        var query = db.Learners.AsNoTracking().AsQueryable();

        if (!includeArchived)
        {
            query = query.Where(l => !l.IsArchived);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(l =>
                l.FirstName.ToLower().Contains(term) ||
                l.LastName.ToLower().Contains(term) ||
                (l.StudentNumber != null && l.StudentNumber.ToLower().Contains(term)));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderBy(l => l.LastName)
            .ThenBy(l => l.FirstName)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(l => new LearnerSummaryDto(l.Id, l.FirstName, l.LastName, l.StudentNumber, l.IsArchived))
            .ToListAsync(ct);

        return new PagedResult<LearnerSummaryDto>(items, total);
    }

    public async Task<LearnerDetailDto> GetAsync(Guid id, CancellationToken ct = default)
    {
        var learner = await db.Learners.AsNoTracking().FirstOrDefaultAsync(l => l.Id == id, ct)
            ?? throw new NotFoundException("Learner not found.");

        return new LearnerDetailDto(
            learner.Id,
            learner.FirstName,
            learner.LastName,
            learner.StudentNumber,
            learner.IsArchived,
            learner.CreatedAtUtc);
    }

    public async Task<LearnerDetailDto> CreateAsync(CreateLearnerRequest request, CancellationToken ct = default)
    {
        await EnsureUniqueStudentNumberAsync(request.StudentNumber, null, ct);

        var entity = new Learner
        {
            Id = Guid.NewGuid(),
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            StudentNumber = string.IsNullOrWhiteSpace(request.StudentNumber) ? null : request.StudentNumber.Trim(),
            CreatedAtUtc = DateTime.UtcNow,
        };

        db.Learners.Add(entity);
        await db.SaveChangesAsync(ct);
        return await GetAsync(entity.Id, ct);
    }

    public async Task<LearnerDetailDto> UpdateAsync(Guid id, UpdateLearnerRequest request, CancellationToken ct = default)
    {
        var entity = await db.Learners.FirstOrDefaultAsync(l => l.Id == id, ct)
            ?? throw new NotFoundException("Learner not found.");

        await EnsureUniqueStudentNumberAsync(request.StudentNumber, id, ct);

        entity.FirstName = request.FirstName.Trim();
        entity.LastName = request.LastName.Trim();
        entity.StudentNumber = string.IsNullOrWhiteSpace(request.StudentNumber) ? null : request.StudentNumber.Trim();

        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task ArchiveAsync(Guid id, CancellationToken ct = default)
    {
        var entity = await db.Learners.FirstOrDefaultAsync(l => l.Id == id, ct)
            ?? throw new NotFoundException("Learner not found.");

        var now = DateTime.UtcNow;
        var activeEnrolments = await db.ClassEnrolments
            .Where(e => e.LearnerId == id && e.RemovedAtUtc == null)
            .ToListAsync(ct);

        foreach (var enrolment in activeEnrolments)
        {
            enrolment.RemovedAtUtc = now;
        }

        entity.IsArchived = true;
        await db.SaveChangesAsync(ct);
    }

    private async Task EnsureUniqueStudentNumberAsync(string? studentNumber, Guid? excludeId, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(studentNumber))
        {
            return;
        }

        var normalized = studentNumber.Trim();
        var exists = await db.Learners.AnyAsync(
            l => l.StudentNumber == normalized && (!excludeId.HasValue || l.Id != excludeId),
            ct);

        if (exists)
        {
            throw new ConflictException("A learner with this student number already exists.");
        }
    }
}