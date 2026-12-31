using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class AssessmentSectionConfiguration : IEntityTypeConfiguration<AssessmentSection>
{
    public void Configure(EntityTypeBuilder<AssessmentSection> builder)
    {
        builder.Property(s => s.Title).HasMaxLength(200).IsRequired();
        builder.Property(s => s.Instructions).HasMaxLength(4000);
        builder.HasIndex(s => new { s.AssessmentId, s.SortOrder });
        builder.HasOne(s => s.Assessment).WithMany(a => a.Sections).HasForeignKey(s => s.AssessmentId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}