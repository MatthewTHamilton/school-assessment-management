namespace Sams.Api.Models.Learners;

public record LearnerSummaryDto(Guid Id, string FirstName, string LastName, string? StudentNumber, bool IsArchived);

public record LearnerDetailDto(
    Guid Id,
    string FirstName,
    string LastName,
    string? StudentNumber,
    bool IsArchived,
    DateTime CreatedAtUtc);

public record CreateLearnerRequest(string FirstName, string LastName, string? StudentNumber);

public record UpdateLearnerRequest(string FirstName, string LastName, string? StudentNumber);