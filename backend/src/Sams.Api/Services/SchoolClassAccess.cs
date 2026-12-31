using Microsoft.EntityFrameworkCore;
using Sams.Api.Exceptions;
using Sams.Domain.Entities;
using Sams.Domain.Enums;
using Sams.Infrastructure.Identity;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

public class SchoolClassAccess(SamsDbContext db, ICurrentUser currentUser)
{
    public IQueryable<SchoolClass> Query() => ApplyScope(db.SchoolClasses.AsQueryable());

    public IQueryable<SchoolClass> ApplyScope(IQueryable<SchoolClass> query)
    {
        if (currentUser.Role == UserRole.Teacher && currentUser.UserId is Guid teacherId)
        {
            return query.Where(c => c.TeacherId == teacherId);
        }

        return query;
    }

    public async Task<SchoolClass> RequireAsync(Guid classId, bool track = false, CancellationToken ct = default)
    {
        var query = ApplyScope(db.SchoolClasses);
        if (!track)
        {
            query = query.AsNoTracking();
        }

        return await query.FirstOrDefaultAsync(c => c.Id == classId, ct)
            ?? throw new NotFoundException("School class not found.");
    }

    public async Task<Guid> ResolveTeacherIdForCreateAsync(Guid? requestedTeacherId, CancellationToken ct)
    {
        if (currentUser.Role == UserRole.Teacher)
        {
            if (currentUser.UserId is null)
            {
                throw new ApiException("Teacher account is not valid.", statusCode: 403);
            }

            if (requestedTeacherId is Guid other && other != currentUser.UserId)
            {
                throw new ApiException("Teachers may only create classes assigned to themselves.", statusCode: 403);
            }

            return currentUser.UserId.Value;
        }

        if (!requestedTeacherId.HasValue)
        {
            throw new ApiException("A teacher must be assigned to the class.");
        }

        await ValidateTeacherUserAsync(requestedTeacherId.Value, ct);
        return requestedTeacherId.Value;
    }

    public async Task<Guid> ResolveTeacherIdForUpdateAsync(Guid? requestedTeacherId, CancellationToken ct)
    {
        if (currentUser.Role == UserRole.Teacher)
        {
            if (currentUser.UserId is null)
            {
                throw new ApiException("Teacher account is not valid.", statusCode: 403);
            }

            return currentUser.UserId.Value;
        }

        if (!requestedTeacherId.HasValue)
        {
            throw new ApiException("A teacher must be assigned to the class.");
        }

        await ValidateTeacherUserAsync(requestedTeacherId.Value, ct);
        return requestedTeacherId.Value;
    }

    public async Task ValidateTeacherUserAsync(Guid teacherUserId, CancellationToken ct)
    {
        var exists = await db.Users.AsNoTracking()
            .AnyAsync(u => u.Id == teacherUserId && u.Role == UserRole.Teacher, ct);
        if (!exists)
        {
            throw new ApiException("Selected teacher is not a valid teacher account.");
        }
    }
}