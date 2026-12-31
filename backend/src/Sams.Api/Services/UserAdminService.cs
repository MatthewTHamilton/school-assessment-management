using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Api.Models.Auth;
using Sams.Domain.Authorization;
using Sams.Domain.Enums;
using Sams.Infrastructure.Identity;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class UserAdminService(UserManager<ApplicationUser> userManager, SamsDbContext db)
{
    public async Task<IReadOnlyList<UserSummaryResponse>> ListAsync(CancellationToken ct = default) =>
        await userManager.Users
            .AsNoTracking()
            .OrderBy(u => u.Email)
            .Select(u => new UserSummaryResponse(
                u.Id,
                u.Email ?? string.Empty,
                u.DisplayName,
                u.Role,
                u.LearnerId))
            .ToListAsync(ct);

    public async Task<UserSummaryResponse> CreateAsync(CreateUserRequest request, CancellationToken ct = default)
    {
        if (!Enum.IsDefined(request.Role))
        {
            throw new ApiException("Invalid role.");
        }

        if (request.Role == UserRole.Student)
        {
            if (request.LearnerId is null)
            {
                throw new ApiException("Student accounts must be linked to a learner.");
            }

            var learnerExists = await db.Learners.AnyAsync(l => l.Id == request.LearnerId, ct);
            if (!learnerExists)
            {
                throw new NotFoundException("Learner not found.");
            }

            var linked = await userManager.Users.AnyAsync(u => u.LearnerId == request.LearnerId, ct);
            if (linked)
            {
                throw new ConflictException("That learner already has a student account.");
            }
        }
        else if (request.LearnerId is not null)
        {
            throw new ApiException("Only student accounts may be linked to a learner.");
        }

        var email = request.Email.Trim();
        var user = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            UserName = email,
            Email = email,
            EmailConfirmed = true,
            DisplayName = request.DisplayName.Trim(),
            Role = request.Role,
            LearnerId = request.LearnerId,
        };

        var result = await userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
        {
            throw new ApiException(string.Join(" ", result.Errors.Select(e => e.Description)));
        }

        await userManager.AddToRoleAsync(user, request.Role.ToString());

        return new UserSummaryResponse(user.Id, email, user.DisplayName, user.Role, user.LearnerId);
    }
}