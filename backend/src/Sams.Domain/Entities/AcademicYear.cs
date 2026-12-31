namespace Sams.Domain.Entities;

public class AcademicYear
{
    public int Id { get; set; }
    public int Year { get; set; }
    public bool IsArchived { get; set; }

    public ICollection<SchoolClass> SchoolClasses { get; set; } = [];
}