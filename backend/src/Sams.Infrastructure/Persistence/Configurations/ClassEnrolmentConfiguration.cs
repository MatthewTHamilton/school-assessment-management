using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class ClassEnrolmentConfiguration : IEntityTypeConfiguration<ClassEnrolment>
{
    public void Configure(EntityTypeBuilder<ClassEnrolment> builder)
    {
        builder.HasIndex(e => new { e.SchoolClassId, e.LearnerId }).IsUnique();
        builder.HasOne(e => e.SchoolClass).WithMany(c => c.Enrolments).HasForeignKey(e => e.SchoolClassId);
        builder.HasOne(e => e.Learner).WithMany(l => l.Enrolments).HasForeignKey(e => e.LearnerId);
    }
}