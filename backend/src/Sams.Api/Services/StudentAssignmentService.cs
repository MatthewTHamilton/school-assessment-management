using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Assignments;
using Sams.Domain.Enums;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class StudentAssignmentService(SamsDbContext db, ICurrentUser currentUser)
{
    public async Task<IReadOnlyList<StudentAssignmentListItemDto>> ListForCurrentStudentAsync(
        CancellationToken ct = default)
    {
        var learnerId = currentUser.LearnerId
            ?? throw new ApiException("Student account is not linked to a learner.", statusCode: 403);

        var classIds = await db.ClassEnrolments.AsNoTracking()
            .Where(e => e.LearnerId == learnerId && e.RemovedAtUtc == null && !e.Learner.IsArchived)
            .Select(e => e.SchoolClassId)
            .ToListAsync(ct);

        if (classIds.Count == 0)
        {
            return [];
        }

        return await db.AssessmentAssignments.AsNoTracking()
            .Where(a => classIds.Contains(a.SchoolClassId))
            .Include(a => a.Assessment)
            .Include(a => a.SchoolClass)
            .OrderByDescending(a => a.DueDate)
            .ThenBy(a => a.Assessment.Name)
            .Select(a => new StudentAssignmentListItemDto(
                a.Id,
                a.Assessment.Name,
                a.SchoolClass.Name,
                a.Status,
                a.MaxMarksSnapshot,
                a.DueDate,
                a.Status != AssignmentStatus.Closed))
            .ToListAsync(ct);
    }
}