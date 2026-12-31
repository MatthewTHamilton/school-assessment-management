namespace Sams.Api.Models.Reference;

public record LookupDto(int Id, string Name);

public record AcademicYearDto(int Id, int Year, bool IsArchived);

public record GradeDto(int Id, int Level, string DisplayName);

public record SubjectDto(int Id, string Name, string? Code);

public record AssessmentTypeDto(int Id, string Name);