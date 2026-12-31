namespace Sams.Domain.Entities;

public class ClassEnrolment
{
    public Guid Id { get; set; }
    public Guid SchoolClassId { get; set; }
    public SchoolClass SchoolClass { get; set; } = null!;
    public Guid LearnerId { get; set; }
    public Learner Learner { get; set; } = null!;
    public DateTime EnrolledAtUtc { get; set; }
    public DateTime? RemovedAtUtc { get; set; }

    public bool IsActive => RemovedAtUtc is null;
}