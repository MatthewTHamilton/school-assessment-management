namespace Sams.Api.Models.Enrolments;

public record ClassLearnerDto(Guid LearnerId, string FirstName, string LastName, string? StudentNumber);

public record EnrolLearnerRequest(Guid LearnerId);