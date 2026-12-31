using Sams.Domain.Enums;

namespace Sams.Api.Services;

public interface ICurrentUser
{
    bool IsAuthenticated { get; }

    Guid? UserId { get; }

    UserRole? Role { get; }

    Guid? LearnerId { get; }

    bool HasPermission(string permission);
}