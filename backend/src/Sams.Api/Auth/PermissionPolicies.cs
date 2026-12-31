using Microsoft.AspNetCore.Authorization;
using Sams.Domain.Authorization;

namespace Sams.Api.Auth;

public static class PermissionPolicies
{
    public static void Register(AuthorizationOptions options)
    {
        foreach (var permission in AppPermissions.All)
        {
            options.AddPolicy(permission, policy =>
                policy.AddRequirements(new PermissionRequirement(permission)));
        }

        options.AddPolicy("Authenticated", policy => policy.RequireAuthenticatedUser());
    }
}