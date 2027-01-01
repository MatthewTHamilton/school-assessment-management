namespace Sams.Domain.Entities;

public class AssessmentAnswer
{
    public Guid Id { get; set; }
    public Guid SubmissionId { get; set; }
    public AssessmentSubmission Submission { get; set; } = null!;
    public Guid QuestionId { get; set; }
    public AssessmentQuestion Question { get; set; } = null!;
    public string? TextValue { get; set; }
    public decimal? NumericValue { get; set; }
    public bool? BooleanValue { get; set; }
    public Guid? SelectedOptionId { get; set; }
    public AssessmentQuestionOption? SelectedOption { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
}