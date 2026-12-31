using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class SubjectConfiguration : IEntityTypeConfiguration<Subject>
{
    public void Configure(EntityTypeBuilder<Subject> builder)
    {
        builder.Property(s => s.Name).HasMaxLength(128).IsRequired();
        builder.HasIndex(s => s.Name).IsUnique();
        builder.Property(s => s.Code).HasMaxLength(16);
        builder.HasIndex(s => s.Code).IsUnique().HasFilter("\"Code\" IS NOT NULL");
    }
}