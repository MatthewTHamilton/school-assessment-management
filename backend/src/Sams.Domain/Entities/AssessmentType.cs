namespace Sams.Domain.Entities;

public class AssessmentType
{
    public int Id { get; set; }
    public required string Name { get; set; }

    public ICollection<Assessment> Assessments { get; set; } = [];
}