namespace Sams.Api.Models.SchoolClasses;

public record SchoolClassSummaryDto(
    Guid Id,
    string Name,
    int AcademicYear,
    string GradeDisplayName,
    string SubjectName,
    Guid? TeacherId,
    string? TeacherName,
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
    Guid? TeacherId,
    string? TeacherName,
    bool IsArchived);

public record CreateSchoolClassRequest(
    string Name,
    int AcademicYearId,
    int GradeId,
    int SubjectId,
    Guid? TeacherId);

public record UpdateSchoolClassRequest(
    string Name,
    int AcademicYearId,
    int GradeId,
    int SubjectId,
    Guid? TeacherId);