namespace Sams.Api.Models.Assessments;

public record AssessmentSummaryDto(
    Guid Id,
    string Name,
    string SubjectName,
    string GradeDisplayName,
    string AssessmentTypeName,
    decimal MaxMarks,
    bool IsArchived);

public record AssessmentDetailDto(
    Guid Id,
    string Name,
    int SubjectId,
    string SubjectName,
    int GradeId,
    string GradeDisplayName,
    int AssessmentTypeId,
    string AssessmentTypeName,
    decimal MaxMarks,
    string? Description,
    bool IsArchived,
    Guid? SourceAssessmentId,
    bool StructureLocked,
    IReadOnlyList<AssessmentSectionDto> Sections);

public record CreateAssessmentRequest(
    string Name,
    int SubjectId,
    int GradeId,
    int AssessmentTypeId,
    decimal? MaxMarks,
    string? Description,
    IReadOnlyList<AssessmentSectionDto>? Sections);

public record UpdateAssessmentRequest(
    string Name,
    int SubjectId,
    int GradeId,
    int AssessmentTypeId,
    decimal? MaxMarks,
    string? Description,
    IReadOnlyList<AssessmentSectionDto>? Sections);