using Microsoft.AspNetCore.Identity;
using Sams.Domain.Enums;

namespace Sams.Infrastructure.Identity;

public class ApplicationUser : IdentityUser<Guid>
{
    public string DisplayName { get; set; } = string.Empty;

    public UserRole Role { get; set; }

    /// <summary>Linked learner record when <see cref="Role"/> is <see cref="UserRole.Student"/>.</summary>
    public Guid? LearnerId { get; set; }
}