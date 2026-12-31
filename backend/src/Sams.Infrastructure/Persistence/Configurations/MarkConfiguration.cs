using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class MarkConfiguration : IEntityTypeConfiguration<Mark>
{
    public void Configure(EntityTypeBuilder<Mark> builder)
    {
        builder.Property(m => m.Score).HasPrecision(8, 2);
        builder.HasIndex(m => new { m.AssessmentAssignmentId, m.LearnerId }).IsUnique();
        builder.HasOne(m => m.AssessmentAssignment).WithMany(a => a.Marks).HasForeignKey(m => m.AssessmentAssignmentId);
        builder.HasOne(m => m.Learner).WithMany(l => l.Marks).HasForeignKey(m => m.LearnerId);
    }
}