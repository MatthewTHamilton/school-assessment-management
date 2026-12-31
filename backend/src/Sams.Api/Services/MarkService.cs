using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Marks;
using Sams.Domain.Authorization;
using Sams.Domain.Entities;
using Sams.Domain.Enums;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class MarkService(SamsDbContext db, ICurrentUser currentUser, SchoolClassAccess classAccess)
{
    public async Task<IReadOnlyList<MarkRowDto>> GetMarkSheetAsync(Guid assignmentId, CancellationToken ct = default)
    {
        var assignment = await db.AssessmentAssignments.AsNoTracking()
            .Include(a => a.SchoolClass)
            .FirstOrDefaultAsync(a => a.Id == assignmentId, ct)
            ?? throw new NotFoundException("Assessment assignment not found.");

        await EnsureClassAccessForMarksAsync(assignment.SchoolClassId, ct);

        var learners = await db.ClassEnrolments.AsNoTracking()
            .Where(e => e.SchoolClassId == assignment.SchoolClassId && e.RemovedAtUtc == null && !e.Learner.IsArchived)
            .Include(e => e.Learner)
            .OrderBy(e => e.Learner.LastName)
            .ThenBy(e => e.Learner.FirstName)
            .Select(e => e.Learner)
            .ToListAsync(ct);

        var marks = await db.Marks.AsNoTracking()
            .Where(m => m.AssessmentAssignmentId == assignmentId)
            .ToDictionaryAsync(m => m.LearnerId, ct);

        var rows = learners.Select(l =>
        {
            marks.TryGetValue(l.Id, out var mark);
            var score = mark?.Score;
            return new MarkRowDto(
                l.Id,
                l.FirstName,
                l.LastName,
                score,
                score is null ? null : Math.Round(score.Value / assignment.MaxMarksSnapshot * 100, 2),
                score is null);
        }).ToList();

        if (currentUser.Role == UserRole.Student)
        {
            var learnerId = currentUser.LearnerId
                ?? throw new ApiException("Student account is not linked to a learner.", statusCode: 403);
            rows = rows.Where(r => r.LearnerId == learnerId).ToList();
        }

        return rows;
    }

    public async Task SaveMarksAsync(Guid assignmentId, SaveMarksRequest request, CancellationToken ct = default)
    {
        var assignment = await db.AssessmentAssignments
            .Include(a => a.SchoolClass)
            .FirstOrDefaultAsync(a => a.Id == assignmentId, ct)
            ?? throw new NotFoundException("Assessment assignment not found.");

        await EnsureClassAccessForMarksAsync(assignment.SchoolClassId, ct);

        if (assignment.Status == AssignmentStatus.Closed)
        {
            throw new ApiException("Marks cannot be changed on a closed assignment.");
        }

        var enrolledIds = await db.ClassEnrolments
            .Where(e => e.SchoolClassId == assignment.SchoolClassId && e.RemovedAtUtc == null && !e.Learner.IsArchived)
            .Select(e => e.LearnerId)
            .ToListAsync(ct);

        var enrolledSet = enrolledIds.ToHashSet();

        var marksToSave = request.Marks;
        if (currentUser.Role == UserRole.Student)
        {
            if (!currentUser.HasPermission(AppPermissions.MarksEdit))
            {
                throw new ApiException("You do not have permission to submit marks.", statusCode: 403);
            }

            var learnerId = currentUser.LearnerId
                ?? throw new ApiException("Student account is not linked to a learner.", statusCode: 403);

            if (marksToSave.Any(m => m.LearnerId != learnerId))
            {
                throw new ApiException("Students may only submit their own mark.", statusCode: 403);
            }
        }

        foreach (var item in marksToSave)
        {
            if (!enrolledSet.Contains(item.LearnerId))
            {
                throw new ApiException($"Learner {item.LearnerId} is not actively enrolled in this class.");
            }

            if (!Mark.IsScoreValid(item.Score, assignment.MaxMarksSnapshot))
            {
                throw new ApiException(
                    $"Mark for learner {item.LearnerId} must be between 0 and {assignment.MaxMarksSnapshot}.");
            }
        }

        var existing = await db.Marks
            .Where(m => m.AssessmentAssignmentId == assignmentId)
            .ToDictionaryAsync(m => m.LearnerId, ct);

        var now = DateTime.UtcNow;

        foreach (var item in marksToSave)
        {
            if (existing.TryGetValue(item.LearnerId, out var mark))
            {
                mark.Score = item.Score;
                mark.UpdatedAtUtc = now;
            }
            else
            {
                db.Marks.Add(new Mark
                {
                    Id = Guid.NewGuid(),
                    AssessmentAssignmentId = assignmentId,
                    LearnerId = item.LearnerId,
                    Score = item.Score,
                    UpdatedAtUtc = now,
                });
            }
        }

        await db.SaveChangesAsync(ct);
    }

    private async Task EnsureClassAccessForMarksAsync(Guid classId, CancellationToken ct)
    {
        if (currentUser.Role == UserRole.Student)
        {
            var learnerId = currentUser.LearnerId
                ?? throw new ApiException("Student account is not linked to a learner.", statusCode: 403);

            var enrolled = await db.ClassEnrolments.AsNoTracking()
                .AnyAsync(
                    e => e.SchoolClassId == classId
                        && e.LearnerId == learnerId
                        && e.RemovedAtUtc == null
                        && !e.Learner.IsArchived,
                    ct);

            if (!enrolled)
            {
                throw new NotFoundException("Assessment assignment not found.");
            }

            return;
        }

        await classAccess.RequireAsync(classId, ct: ct);
    }
}