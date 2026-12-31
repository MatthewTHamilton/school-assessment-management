using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Sams.Domain.Entities;

namespace Sams.Infrastructure.Persistence.Configurations;

public class SchoolClassConfiguration : IEntityTypeConfiguration<SchoolClass>
{
    public void Configure(EntityTypeBuilder<SchoolClass> builder)
    {
        builder.ToTable("SchoolClasses");
        builder.Property(c => c.Name).HasMaxLength(256).IsRequired();
        builder.HasOne(c => c.AcademicYear).WithMany(y => y.SchoolClasses).HasForeignKey(c => c.AcademicYearId);
        builder.HasOne(c => c.Grade).WithMany(g => g.SchoolClasses).HasForeignKey(c => c.GradeId);
        builder.HasOne(c => c.Subject).WithMany(s => s.SchoolClasses).HasForeignKey(c => c.SubjectId);
    }
}