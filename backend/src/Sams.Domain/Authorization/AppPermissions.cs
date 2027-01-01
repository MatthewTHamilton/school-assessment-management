namespace Sams.Domain.Authorization;

/// <summary>View and edit permissions per area. Roles are composed of these grants.</summary>
public static class AppPermissions
{
    public const string ClassesView = "classes.view";
    public const string ClassesEdit = "classes.edit";

    public const string LearnersView = "learners.view";
    public const string LearnersEdit = "learners.edit";

    public const string AssessmentsView = "assessments.view";
    public const string AssessmentsEdit = "assessments.edit";

    public const string AssignmentsView = "assignments.view";
    public const string AssignmentsEdit = "assignments.edit";

    public const string MarksView = "marks.view";
    public const string MarksEdit = "marks.edit";

    public const string SubmissionsEdit = "submissions.edit";

    public const string UsersView = "users.view";
    public const string UsersEdit = "users.edit";
    public const string UsersDelete = "users.delete";

    public static IReadOnlyList<string> All { get; } =
    [
        ClassesView,
        ClassesEdit,
        LearnersView,
        LearnersEdit,
        AssessmentsView,
        AssessmentsEdit,
        AssignmentsView,
        AssignmentsEdit,
        MarksView,
        MarksEdit,
        SubmissionsEdit,
        UsersView,
        UsersEdit,
        UsersDelete,
    ];

    public static IReadOnlyList<string> ForRole(Enums.UserRole role) => role switch
    {
        Enums.UserRole.Admin => All,
        Enums.UserRole.Teacher =>
        [
            ClassesView,
            AssessmentsView,
            AssessmentsEdit,
            AssignmentsView,
            AssignmentsEdit,
            MarksView,
            MarksEdit,
            LearnersView,
        ],
        Enums.UserRole.Student =>
        [
            AssignmentsView,
            MarksView,
            SubmissionsEdit,
        ],
        _ => [],
    };
}