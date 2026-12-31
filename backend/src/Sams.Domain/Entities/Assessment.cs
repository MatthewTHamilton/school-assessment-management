namespace Sams.Domain.Entities;

public class Assessment
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public int SubjectId { get; set; }
    public Subject Subject { get; set; } = null!;
    public int GradeId { get; set; }
    public Grade Grade { get; set; } = null!;
    public int AssessmentTypeId { get; set; }
    public AssessmentType AssessmentType { get; set; } = null!;
    public decimal MaxMarks { get; set; }
    public string? Description { get; set; }
    public bool IsArchived { get; set; }
    public Guid? SourceAssessmentId { get; set; }

    public ICollection<AssessmentAssignment> Assignments { get; set; } = [];
    public ICollection<AssessmentSection> Sections { get; set; } = [];
}