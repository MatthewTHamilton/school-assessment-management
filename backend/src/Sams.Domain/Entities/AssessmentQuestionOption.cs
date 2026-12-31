namespace Sams.Domain.Entities;

public class AssessmentQuestionOption
{
    public Guid Id { get; set; }
    public Guid QuestionId { get; set; }
    public AssessmentQuestion Question { get; set; } = null!;
    public required string Label { get; set; }
    public int SortOrder { get; set; }
    public bool IsCorrect { get; set; }
}