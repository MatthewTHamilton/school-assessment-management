namespace Sams.Domain.Entities;

public class Learner
{
    public Guid Id { get; set; }
    public required string FirstName { get; set; }
    public required string LastName { get; set; }
    public string? StudentNumber { get; set; }
    public bool IsArchived { get; set; }
    public DateTime CreatedAtUtc { get; set; }

    public ICollection<ClassEnrolment> Enrolments { get; set; } = [];
    public ICollection<Mark> Marks { get; set; } = [];
    public ICollection<AssessmentSubmission> Submissions { get; set; } = [];
}