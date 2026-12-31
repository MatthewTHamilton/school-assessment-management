namespace Sams.Api.Models.SchoolClasses;

public record SchoolClassSummaryDto(
    Guid Id,
    string Name,
    int AcademicYear,
    string GradeDisplayName,
    string SubjectName,
    bool IsArchived);

public record SchoolClassDetailDto(
    Guid Id,
    string Name,
    int AcademicYearId,
    int AcademicYear,
    int GradeId,
    string GradeDisplayName,
    int SubjectId,
    string SubjectName,
    bool IsArchived);

public record CreateSchoolClassRequest(string Name, int AcademicYearId, int GradeId, int SubjectId);

public record UpdateSchoolClassRequest(string Name, int AcademicYearId, int GradeId, int SubjectId);