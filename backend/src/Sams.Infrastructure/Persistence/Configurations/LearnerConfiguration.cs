using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class LearnerConfiguration : IEntityTypeConfiguration<Learner>
{
    public void Configure(EntityTypeBuilder<Learner> builder)
    {
        builder.Property(l => l.FirstName).HasMaxLength(128).IsRequired();
        builder.Property(l => l.LastName).HasMaxLength(128).IsRequired();
        builder.Property(l => l.StudentNumber).HasMaxLength(32);
        builder.HasIndex(l => l.StudentNumber).IsUnique().HasFilter("\"StudentNumber\" IS NOT NULL");
    }
}