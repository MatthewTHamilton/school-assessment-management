using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class AssessmentQuestionConfiguration : IEntityTypeConfiguration<AssessmentQuestion>
{
    public void Configure(EntityTypeBuilder<AssessmentQuestion> builder)
    {
        builder.Property(q => q.Prompt).HasMaxLength(4000).IsRequired();
        builder.Property(q => q.ModelAnswer).HasMaxLength(8000);
        builder.HasIndex(q => new { q.SectionId, q.SortOrder });
        builder.HasOne(q => q.Section).WithMany(s => s.Questions).HasForeignKey(q => q.SectionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}