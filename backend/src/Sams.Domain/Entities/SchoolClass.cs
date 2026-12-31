namespace Sams.Domain.Entities;

public class SchoolClass
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public int AcademicYearId { get; set; }
    public AcademicYear AcademicYear { get; set; } = null!;
    public int GradeId { get; set; }
    public Grade Grade { get; set; } = null!;
    public int SubjectId { get; set; }
    public Subject Subject { get; set; } = null!;
    public bool IsArchived { get; set; }
    public Guid? TeacherId { get; set; }

    public ICollection<ClassEnrolment> Enrolments { get; set; } = [];
    public ICollection<AssessmentAssignment> AssessmentAssignments { get; set; } = [];
}