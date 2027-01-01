using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using Sams.Domain.Entities;
using Sams.Infrastructure.Identity;

namespace Sams.Infrastructure.Persistence;

public class SamsDbContext(DbContextOptions<SamsDbContext> options)
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<AcademicYear> AcademicYears => Set<AcademicYear>();
    public DbSet<Grade> Grades => Set<Grade>();
    public DbSet<Subject> Subjects => Set<Subject>();
    public DbSet<AssessmentType> AssessmentTypes => Set<AssessmentType>();
    public DbSet<Learner> Learners => Set<Learner>();
    public DbSet<SchoolClass> SchoolClasses => Set<SchoolClass>();
    public DbSet<ClassEnrolment> ClassEnrolments => Set<ClassEnrolment>();
    public DbSet<Assessment> Assessments => Set<Assessment>();
    public DbSet<AssessmentSection> AssessmentSections => Set<AssessmentSection>();
    public DbSet<AssessmentQuestion> AssessmentQuestions => Set<AssessmentQuestion>();
    public DbSet<AssessmentQuestionOption> AssessmentQuestionOptions => Set<AssessmentQuestionOption>();
    public DbSet<AssessmentAssignment> AssessmentAssignments => Set<AssessmentAssignment>();
    public DbSet<Mark> Marks => Set<Mark>();
    public DbSet<AssessmentSubmission> AssessmentSubmissions => Set<AssessmentSubmission>();
    public DbSet<AssessmentAnswer> AssessmentAnswers => Set<AssessmentAnswer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(SamsDbContext).Assembly);
    }
}