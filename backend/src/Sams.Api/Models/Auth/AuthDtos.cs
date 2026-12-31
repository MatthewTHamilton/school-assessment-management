using Sams.Domain.Enums;

namespace Sams.Api.Models.Auth;

public record LoginRequest(string Email, string Password);

public record LoginResponse(string AccessToken, DateTime ExpiresAtUtc, UserProfileResponse Profile);

public record UserProfileResponse(
    Guid Id,
    string Email,
    string DisplayName,
    UserRole Role,
  IReadOnlyList<string> Permissions,
    Guid? LearnerId);

public record CreateUserRequest(
    string Email,
    string Password,
    string DisplayName,
    UserRole Role,
    Guid? LearnerId);

public record UserSummaryResponse(
    Guid Id,
    string Email,
    string DisplayName,
    UserRole Role,
    Guid? LearnerId);