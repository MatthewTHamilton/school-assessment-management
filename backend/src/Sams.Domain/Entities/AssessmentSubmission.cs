using Sams.Domain.Enums;

namespace Sams.Domain.Entities;

public class AssessmentSubmission
{
    public Guid Id { get; set; }
    public Guid AssessmentAssignmentId { get; set; }
    public AssessmentAssignment AssessmentAssignment { get; set; } = null!;
    public Guid LearnerId { get; set; }
    public Learner Learner { get; set; } = null!;
    public SubmissionStatus Status { get; set; }
    public DateTime UpdatedAtUtc { get; set; }
    public DateTime? SubmittedAtUtc { get; set; }

    public ICollection<AssessmentAnswer> Answers { get; set; } = [];
}