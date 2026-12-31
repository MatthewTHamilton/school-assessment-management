namespace Sams.Domain.Entities;

public class AssessmentSection
{
    public Guid Id { get; set; }
    public Guid AssessmentId { get; set; }
    public Assessment Assessment { get; set; } = null!;
    public required string Title { get; set; }
    public string? Instructions { get; set; }
    public int SortOrder { get; set; }

    public ICollection<AssessmentQuestion> Questions { get; set; } = [];
}