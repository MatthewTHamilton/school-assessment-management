using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Enrolments;
using Sams.Domain.Entities;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class EnrolmentService(SamsDbContext db)
{
    public async Task<IReadOnlyList<ClassLearnerDto>> ListClassLearnersAsync(Guid classId, CancellationToken ct = default)
    {
        if (!await db.SchoolClasses.AnyAsync(c => c.Id == classId, ct))
        {
            throw new NotFoundException("School class not found.");
        }

        return await db.ClassEnrolments.AsNoTracking()
            .Where(e => e.SchoolClassId == classId && e.RemovedAtUtc == null)
            .Include(e => e.Learner)
            .OrderBy(e => e.Learner.LastName)
            .ThenBy(e => e.Learner.FirstName)
            .Select(e => new ClassLearnerDto(
                e.LearnerId,
                e.Learner.FirstName,
                e.Learner.LastName,
                e.Learner.StudentNumber))
            .ToListAsync(ct);
    }

    public async Task EnrolAsync(Guid classId, EnrolLearnerRequest request, CancellationToken ct = default)
    {
        var schoolClass = await db.SchoolClasses.FirstOrDefaultAsync(c => c.Id == classId, ct)
            ?? throw new NotFoundException("School class not found.");

        var learner = await db.Learners.FirstOrDefaultAsync(l => l.Id == request.LearnerId, ct)
            ?? throw new NotFoundException("Learner not found.");

        if (learner.IsArchived)
        {
            throw new ApiException("Cannot enrol an archived learner.");
        }

        var existing = await db.ClassEnrolments
            .FirstOrDefaultAsync(e => e.SchoolClassId == classId && e.LearnerId == request.LearnerId, ct);

        if (existing is not null)
        {
            if (existing.RemovedAtUtc is null)
            {
                throw new ConflictException("Learner is already enrolled in this class.");
            }

            existing.RemovedAtUtc = null;
            existing.EnrolledAtUtc = DateTime.UtcNow;
        }
        else
        {
            db.ClassEnrolments.Add(new ClassEnrolment
            {
                Id = Guid.NewGuid(),
                SchoolClassId = schoolClass.Id,
                LearnerId = learner.Id,
                EnrolledAtUtc = DateTime.UtcNow,
            });
        }

        await db.SaveChangesAsync(ct);
    }

    public async Task RemoveAsync(Guid classId, Guid learnerId, CancellationToken ct = default)
    {
        var enrolment = await db.ClassEnrolments
            .FirstOrDefaultAsync(e => e.SchoolClassId == classId && e.LearnerId == learnerId, ct)
            ?? throw new NotFoundException("Enrolment not found.");

        if (enrolment.RemovedAtUtc is not null)
        {
            return;
        }

        enrolment.RemovedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }
}