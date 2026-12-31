using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Assignments;
using Sams.Domain.Entities;
using Sams.Domain.Enums;
using Sams.Domain.Rules;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class AssignmentService(SamsDbContext db, SchoolClassAccess classAccess)
{
    public async Task<IReadOnlyList<AssessmentAssignmentSummaryDto>> ListForClassAsync(
        Guid classId,
        CancellationToken ct = default)
    {
        await classAccess.RequireAsync(classId, ct: ct);

        var enrolledCount = await ActiveEnrolmentQueries.LearnersInClass(db, classId).CountAsync(ct);

        return await db.AssessmentAssignments.AsNoTracking()
            .Where(a => a.SchoolClassId == classId)
            .Include(a => a.Assessment)
            .OrderByDescending(a => a.AssessmentDate)
            .Select(a => new AssessmentAssignmentSummaryDto(
                a.Id,
                a.AssessmentId,
                a.Assessment.Name,
                a.AssessmentDate,
                a.DueDate,
                a.Status,
                a.MaxMarksSnapshot,
                db.Marks.Count(m => m.AssessmentAssignmentId == a.Id && m.Score != null),
                enrolledCount))
            .ToListAsync(ct);
    }

    public async Task<AssessmentAssignmentDetailDto> GetAsync(Guid id, CancellationToken ct = default)
    {
        var assignment = await db.AssessmentAssignments.AsNoTracking()
            .Include(a => a.Assessment)
            .Include(a => a.SchoolClass)
            .FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment assignment not found.");

        await classAccess.RequireAsync(assignment.SchoolClassId, ct: ct);

        return new AssessmentAssignmentDetailDto(
            assignment.Id,
            assignment.AssessmentId,
            assignment.Assessment.Name,
            assignment.SchoolClassId,
            assignment.SchoolClass.Name,
            assignment.AssessmentDate,
            assignment.DueDate,
            assignment.Status,
            assignment.MaxMarksSnapshot);
    }

    public async Task<IReadOnlyList<AssessmentAssignmentDetailDto>> CreateBulkAsync(
        CreateAssessmentAssignmentsRequest request,
        CancellationToken ct = default)
    {
        if (request.SchoolClassIds.Count == 0)
        {
            throw new ApiException("At least one class must be selected.");
        }

        var assessment = await db.Assessments.AsNoTracking()
            .FirstOrDefaultAsync(a => a.Id == request.AssessmentId, ct)
            ?? throw new NotFoundException("Assessment not found.");

        if (assessment.IsArchived)
        {
            throw new ApiException("Cannot assign an archived assessment.");
        }

        var classes = await classAccess.Query()
            .Where(c => request.SchoolClassIds.Contains(c.Id) && !c.IsArchived)
            .ToListAsync(ct);

        if (classes.Count != request.SchoolClassIds.Count)
        {
            throw new ApiException("One or more classes were not found or are archived.");
        }

        foreach (var schoolClass in classes)
        {
            if (!AssignmentCompatibility.AreCompatible(
                    schoolClass.GradeId,
                    schoolClass.SubjectId,
                    assessment.GradeId,
                    assessment.SubjectId))
            {
                throw new ApiException(
                    $"Class '{schoolClass.Name}' is not compatible with this assessment's grade and subject.",
                    errors: new Dictionary<string, string[]>
                    {
                        ["schoolClassIds"] =
                        [
                            $"Incompatible class: {schoolClass.Name}",
                        ],
                    });
            }
        }

        var createdIds = new List<Guid>();

        foreach (var schoolClass in classes)
        {
            var assignment = new AssessmentAssignment
            {
                Id = Guid.NewGuid(),
                AssessmentId = assessment.Id,
                SchoolClassId = schoolClass.Id,
                AssessmentDate = request.AssessmentDate,
                DueDate = request.DueDate,
                Status = request.Status,
                MaxMarksSnapshot = assessment.MaxMarks,
            };

            db.AssessmentAssignments.Add(assignment);
            createdIds.Add(assignment.Id);
        }

        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            throw new ConflictException(
                "An assignment with the same assessment, class, and date already exists.");
        }

        var results = new List<AssessmentAssignmentDetailDto>();
        foreach (var id in createdIds)
        {
            results.Add(await GetAsync(id, ct));
        }

        return results;
    }

    public async Task<AssessmentAssignmentDetailDto> UpdateAsync(
        Guid id,
        UpdateAssessmentAssignmentRequest request,
        CancellationToken ct = default)
    {
        var assignment = await db.AssessmentAssignments.FirstOrDefaultAsync(a => a.Id == id, ct)
            ?? throw new NotFoundException("Assessment assignment not found.");

        await classAccess.RequireAsync(assignment.SchoolClassId, track: true, ct);

        if (assignment.Status == AssignmentStatus.Closed)
        {
            throw new ApiException("Closed assignments cannot be modified.");
        }

        assignment.AssessmentDate = request.AssessmentDate;
        assignment.DueDate = request.DueDate;
        assignment.Status = request.Status;

        await db.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }
}