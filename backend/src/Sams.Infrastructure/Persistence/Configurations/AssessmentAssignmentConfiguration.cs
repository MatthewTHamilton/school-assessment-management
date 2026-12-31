using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class AssessmentAssignmentConfiguration : IEntityTypeConfiguration<AssessmentAssignment>
{
    public void Configure(EntityTypeBuilder<AssessmentAssignment> builder)
    {
        builder.Property(a => a.MaxMarksSnapshot).HasPrecision(8, 2);
        builder.HasIndex(a => new { a.AssessmentId, a.SchoolClassId, a.AssessmentDate }).IsUnique();
        builder.HasOne(a => a.Assessment).WithMany(x => x.Assignments).HasForeignKey(a => a.AssessmentId);
        builder.HasOne(a => a.SchoolClass).WithMany(c => c.AssessmentAssignments).HasForeignKey(a => a.SchoolClassId);
    }
}