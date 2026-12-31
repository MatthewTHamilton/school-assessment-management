using System.Security.Claims;
using Sams.Api.Auth;
using Sams.Domain.Enums;

namespace Sams.Api.Services;

public class CurrentUser(IHttpContextAccessor httpContextAccessor) : ICurrentUser
{
    private ClaimsPrincipal? Principal => httpContextAccessor.HttpContext?.User;

    public bool IsAuthenticated => Principal?.Identity?.IsAuthenticated == true;

    public Guid? UserId =>
        Guid.TryParse(Principal?.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    public UserRole? Role =>
        Enum.TryParse<UserRole>(Principal?.FindFirstValue(ClaimTypes.Role), out var role) ? role : null;

    public Guid? LearnerId =>
        Guid.TryParse(Principal?.FindFirstValue("learnerId"), out var id) ? id : null;

    public bool HasPermission(string permission) =>
        Principal?.Claims.Any(c =>
            c.Type == PermissionAuthorizationHandler.PermissionClaimType &&
            string.Equals(c.Value, permission, StringComparison.OrdinalIgnoreCase)) == true;
}