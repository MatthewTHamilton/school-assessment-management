using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class AssessmentQuestionOptionConfiguration : IEntityTypeConfiguration<AssessmentQuestionOption>
{
    public void Configure(EntityTypeBuilder<AssessmentQuestionOption> builder)
    {
        builder.Property(o => o.Label).HasMaxLength(500).IsRequired();
        builder.HasIndex(o => new { o.QuestionId, o.SortOrder });
        builder.HasOne(o => o.Question).WithMany(q => q.Options).HasForeignKey(o => o.QuestionId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}