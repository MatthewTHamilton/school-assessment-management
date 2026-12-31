using Sams.Domain.Enums;

namespace Sams.Api.Models.Assessments;

public record AssessmentQuestionOptionDto(Guid? Id, string Label, int SortOrder, bool? IsCorrect = null);

public record AssessmentQuestionDto(
    Guid? Id,
    string Prompt,
    QuestionAnswerType AnswerType,
    decimal MaxMarks,
    bool IsRequired,
    int SortOrder,
    string? ModelAnswer,
    IReadOnlyList<AssessmentQuestionOptionDto> Options);

public record AssessmentSectionDto(
    Guid? Id,
    string Title,
    string? Instructions,
    int SortOrder,
    IReadOnlyList<AssessmentQuestionDto> Questions);