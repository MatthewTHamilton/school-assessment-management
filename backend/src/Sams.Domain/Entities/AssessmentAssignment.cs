namespace Sams.Domain.Entities;

using Sams.Domain.Enums;

public class AssessmentAssignment
{
    public Guid Id { get; set; }
    public Guid AssessmentId { get; set; }
    public Assessment Assessment { get; set; } = null!;
    public Guid SchoolClassId { get; set; }
    public SchoolClass SchoolClass { get; set; } = null!;
    public DateOnly AssessmentDate { get; set; }
    public DateOnly? DueDate { get; set; }
    public AssignmentStatus Status { get; set; }
    public decimal MaxMarksSnapshot { get; set; }

    public ICollection<Mark> Marks { get; set; } = [];
    public ICollection<AssessmentSubmission> Submissions { get; set; } = [];
}