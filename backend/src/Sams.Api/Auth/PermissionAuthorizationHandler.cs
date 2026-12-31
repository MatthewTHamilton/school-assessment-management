using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Sams.Domain.Authorization;
using Sams.Domain.Enums;

namespace Sams.Api.Auth;

public class PermissionAuthorizationHandler : AuthorizationHandler<PermissionRequirement>
{
    public const string PermissionClaimType = "permission";

    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        PermissionRequirement requirement)
    {
        if (HasPermissionClaim(context.User, requirement.Permission))
        {
            context.Succeed(requirement);
            return Task.CompletedTask;
        }

        var roleValue = context.User.FindFirstValue(ClaimTypes.Role);
        if (Enum.TryParse<UserRole>(roleValue, out var role)
            && AppPermissions.ForRole(role).Contains(requirement.Permission, StringComparer.OrdinalIgnoreCase))
        {
            context.Succeed(requirement);
        }

        return Task.CompletedTask;
    }

    private static bool HasPermissionClaim(ClaimsPrincipal user, string permission) =>
        user.Claims.Any(c =>
            c.Type == PermissionClaimType
            && string.Equals(c.Value, permission, StringComparison.OrdinalIgnoreCase));
}