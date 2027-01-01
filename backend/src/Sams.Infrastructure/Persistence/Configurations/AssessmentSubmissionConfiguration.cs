using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class AssessmentSubmissionConfiguration : IEntityTypeConfiguration<AssessmentSubmission>
{
    public void Configure(EntityTypeBuilder<AssessmentSubmission> builder)
    {
        builder.HasIndex(s => new { s.AssessmentAssignmentId, s.LearnerId }).IsUnique();
        builder.HasOne(s => s.AssessmentAssignment)
            .WithMany(a => a.Submissions)
            .HasForeignKey(s => s.AssessmentAssignmentId);
        builder.HasOne(s => s.Learner)
            .WithMany(l => l.Submissions)
            .HasForeignKey(s => s.LearnerId);
    }
}