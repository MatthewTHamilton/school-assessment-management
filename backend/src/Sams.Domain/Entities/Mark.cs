namespace Sams.Domain.Entities;

public class Mark
{
    public Guid Id { get; set; }
    public Guid AssessmentAssignmentId { get; set; }
    public AssessmentAssignment AssessmentAssignment { get; set; } = null!;
    public Guid LearnerId { get; set; }
    public Learner Learner { get; set; } = null!;
    public decimal? Score { get; set; }
    public DateTime UpdatedAtUtc { get; set; }

    public static bool IsScoreValid(decimal? score, decimal maxMarks) =>
        score is null || (score >= 0 && score <= maxMarks);
}