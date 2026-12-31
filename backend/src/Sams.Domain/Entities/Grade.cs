namespace Sams.Domain.Entities;

public class Grade
{
    public int Id { get; set; }
    public int Level { get; set; }
    public required string DisplayName { get; set; }

    public ICollection<SchoolClass> SchoolClasses { get; set; } = [];
    public ICollection<Assessment> Assessments { get; set; } = [];
}