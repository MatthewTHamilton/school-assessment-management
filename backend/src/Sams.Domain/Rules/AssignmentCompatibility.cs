namespace Sams.Domain.Rules;

public static class AssignmentCompatibility
{
    public static bool AreCompatible(int classGradeId, int classSubjectId, int assessmentGradeId, int assessmentSubjectId) =>
        classGradeId == assessmentGradeId && classSubjectId == assessmentSubjectId;
}