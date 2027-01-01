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

        var classIds = await ActiveEnrolmentQueries.ClassIdsForLearner(db, learnerId).ToListAsync(ct);

        if (classIds.Count == 0)
        {
            return [];
        }

        var assignments = await db.AssessmentAssignments.AsNoTracking()
            .Where(a => classIds.Contains(a.SchoolClassId))
            .Include(a => a.Assessment)
            .Include(a => a.SchoolClass)
            .OrderByDescending(a => a.DueDate)
            .ThenBy(a => a.Assessment.Name)
            .ToListAsync(ct);

        var assignmentIds = assignments.Select(a => a.Id).ToList();

        var submissionByAssignment = await db.AssessmentSubmissions.AsNoTracking()
            .Where(s => s.LearnerId == learnerId && assignmentIds.Contains(s.AssessmentAssignmentId))
            .ToDictionaryAsync(s => s.AssessmentAssignmentId, s => s.Status, ct);

        return assignments
            .Select(a => new StudentAssignmentListItemDto(
                a.Id,
                a.Assessment.Name,
                a.SchoolClass.Name,
                a.Status,
                a.MaxMarksSnapshot,
                a.DueDate,
                a.Status == AssignmentStatus.Closed,
                a.Status == AssignmentStatus.Open,
                submissionByAssignment.GetValueOrDefault(a.Id)))
            .ToList();
    }
}