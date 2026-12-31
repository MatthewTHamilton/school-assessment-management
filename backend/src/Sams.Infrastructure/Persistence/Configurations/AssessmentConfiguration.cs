using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class AssessmentConfiguration : IEntityTypeConfiguration<Assessment>
{
    public void Configure(EntityTypeBuilder<Assessment> builder)
    {
        builder.Property(a => a.Name).HasMaxLength(256).IsRequired();
        builder.Property(a => a.MaxMarks).HasPrecision(8, 2);
        builder.HasOne(a => a.Subject).WithMany(s => s.Assessments).HasForeignKey(a => a.SubjectId);
        builder.HasOne(a => a.Grade).WithMany(g => g.Assessments).HasForeignKey(a => a.GradeId);
        builder.HasOne(a => a.AssessmentType).WithMany(t => t.Assessments).HasForeignKey(a => a.AssessmentTypeId);
    }
}