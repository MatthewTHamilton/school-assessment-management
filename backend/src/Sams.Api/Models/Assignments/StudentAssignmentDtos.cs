using Sams.Domain.Enums;

namespace Sams.Api.Models.Assignments;

public record StudentAssignmentListItemDto(
    Guid AssignmentId,
    string AssessmentName,
    string SchoolClassName,
    AssignmentStatus Status,
    decimal MaxMarksSnapshot,
    DateOnly? DueDate,
    bool CanViewMarks,
    bool CanAnswer,
    SubmissionStatus? SubmissionStatus);