using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;
using Sams.Api.Auth;
using Sams.Api.Exceptions;
using Sams.Api.Models.Auth;
using Sams.Domain.Authorization;
using Sams.Infrastructure.Identity;

namespace Sams.Api.Services;

public class AuthService(
    UserManager<ApplicationUser> userManager,
    SignInManager<ApplicationUser> signInManager,
    TokenService tokenService,
    IOptions<JwtSettings> jwtOptions)
{
    public async Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await userManager.FindByEmailAsync(request.Email.Trim())
            ?? throw new ApiException("Invalid email or password.", statusCode: 401);

        var result = await signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: false);
        if (!result.Succeeded)
        {
            throw new ApiException("Invalid email or password.", statusCode: 401);
        }

        var token = tokenService.CreateAccessToken(user);
        var expires = DateTime.UtcNow.AddMinutes(jwtOptions.Value.ExpiryMinutes);
        return new LoginResponse(token, expires, ToProfile(user));
    }

    public async Task<UserProfileResponse> GetProfileAsync(Guid userId, CancellationToken ct = default)
    {
        var user = await userManager.FindByIdAsync(userId.ToString())
            ?? throw new NotFoundException("User not found.");
        return ToProfile(user);
    }

    private static UserProfileResponse ToProfile(ApplicationUser user) =>
        new(
            user.Id,
            user.Email ?? string.Empty,
            user.DisplayName,
            user.Role,
            AppPermissions.ForRole(user.Role),
            user.LearnerId);
}