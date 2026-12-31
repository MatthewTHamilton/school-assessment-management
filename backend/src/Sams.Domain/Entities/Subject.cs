namespace Sams.Domain.Entities;

public class Subject
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public string? Code { get; set; }

    public ICollection<SchoolClass> SchoolClasses { get; set; } = [];
    public ICollection<Assessment> Assessments { get; set; } = [];
}