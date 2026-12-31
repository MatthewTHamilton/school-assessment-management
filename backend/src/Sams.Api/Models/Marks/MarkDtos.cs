namespace Sams.Api.Models.Marks;

public record MarkRowDto(
    Guid LearnerId,
    string FirstName,
    string LastName,
    decimal? Score,
    decimal? Percentage,
    bool IsMissing);

public record SaveMarksRequest(IReadOnlyList<SaveMarkItem> Marks);

public record SaveMarkItem(Guid LearnerId, decimal? Score);