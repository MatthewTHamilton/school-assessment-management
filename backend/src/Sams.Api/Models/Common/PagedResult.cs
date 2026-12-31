namespace Sams.Api.Models.Common;

public record PagedResult<T>(IReadOnlyList<T> Items, int TotalCount);