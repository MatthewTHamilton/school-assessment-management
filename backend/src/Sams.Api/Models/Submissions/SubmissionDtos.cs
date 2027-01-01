using Sams.Domain.Enums;

namespace Sams.Api.Models.Submissions;

public record SubmissionAnswerDto(
    Guid QuestionId,
    string? TextValue,
    decimal? NumericValue,
    bool? BooleanValue,
    Guid? SelectedOptionId);

public record StudentSubmissionDto(
    Guid Id,
    SubmissionStatus Status,
    DateTime UpdatedAtUtc,
    DateTime? SubmittedAtUtc,
    IReadOnlyList<SubmissionAnswerDto> Answers);

public record SaveSubmissionAnswerItem(
    Guid QuestionId,
    string? TextValue,
    decimal? NumericValue,
    bool? BooleanValue,
    Guid? SelectedOptionId);

public record SaveStudentSubmissionRequest(
    SubmissionStatus Status,
    IReadOnlyList<SaveSubmissionAnswerItem> Answers);