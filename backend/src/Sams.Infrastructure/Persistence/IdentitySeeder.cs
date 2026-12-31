using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sams.Domain.Enums;
using Sams.Infrastructure.Identity;

namespace Sams.Infrastructure.Persistence;

public static class IdentitySeeder
{
    public const string DefaultAdminEmail = "admin@sams.local";
    public const string DefaultAdminPassword = "Admin123!";

    public static async Task SeedAsync(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole<Guid>> roleManager,
        CancellationToken cancellationToken = default)
    {
        foreach (var roleName in Enum.GetNames<UserRole>())
        {
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                await roleManager.CreateAsync(new IdentityRole<Guid>(roleName));
            }
        }

        if (await userManager.Users.AnyAsync(cancellationToken))
        {
            return;
        }

        var admin = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            UserName = DefaultAdminEmail,
            Email = DefaultAdminEmail,
            EmailConfirmed = true,
            DisplayName = "System Administrator",
            Role = UserRole.Admin,
        };

        var result = await userManager.CreateAsync(admin, DefaultAdminPassword);
        if (!result.Succeeded)
        {
            throw new InvalidOperationException(
                "Failed to seed default admin: " + string.Join("; ", result.Errors.Select(e => e.Description)));
        }

        await userManager.AddToRoleAsync(admin, UserRole.Admin.ToString());
    }
}