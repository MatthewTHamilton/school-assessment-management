namespace Sams.Api.Models.Assignments;

using Sams.Domain.Enums;

public record CreateAssessmentAssignmentsRequest(
    Guid AssessmentId,
    IReadOnlyList<Guid> SchoolClassIds,
    DateOnly AssessmentDate,
    DateOnly? DueDate,
    AssignmentStatus Status);

public record AssessmentAssignmentSummaryDto(
    Guid Id,
    Guid AssessmentId,
    string AssessmentName,
    DateOnly AssessmentDate,
    DateOnly? DueDate,
    AssignmentStatus Status,
    decimal MaxMarksSnapshot,
    int MarksCapturedCount,
    int EnrolledLearnerCount);

public record AssessmentAssignmentDetailDto(
    Guid Id,
    Guid AssessmentId,
    string AssessmentName,
    Guid SchoolClassId,
    string SchoolClassName,
    DateOnly AssessmentDate,
    DateOnly? DueDate,
    AssignmentStatus Status,
    decimal MaxMarksSnapshot);

public record UpdateAssessmentAssignmentRequest(
    DateOnly AssessmentDate,
    DateOnly? DueDate,
    AssignmentStatus Status);