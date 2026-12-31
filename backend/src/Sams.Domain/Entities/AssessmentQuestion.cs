using Sams.Domain.Enums;

namespace Sams.Domain.Entities;

public class AssessmentQuestion
{
    public Guid Id { get; set; }
    public Guid SectionId { get; set; }
    public AssessmentSection Section { get; set; } = null!;
    public required string Prompt { get; set; }
    public QuestionAnswerType AnswerType { get; set; }
    public decimal MaxMarks { get; set; }
    public bool IsRequired { get; set; } = true;
    public int SortOrder { get; set; }

    public ICollection<AssessmentQuestionOption> Options { get; set; } = [];
}