using Microsoft.EntityFrameworkCore;
using Sams.Domain.Entities;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Services;

internal static class ActiveEnrolmentQueries
{
    public static IQueryable<Learner> LearnersInClass(SamsDbContext db, Guid classId) =>
        from e in db.ClassEnrolments.AsNoTracking()
        join l in db.Learners.AsNoTracking() on e.LearnerId equals l.Id
        where e.SchoolClassId == classId && e.RemovedAtUtc == null && !l.IsArchived
        select l;

    public static IQueryable<Guid> ClassIdsForLearner(SamsDbContext db, Guid learnerId) =>
        from e in db.ClassEnrolments.AsNoTracking()
        join l in db.Learners.AsNoTracking() on e.LearnerId equals l.Id
        where e.LearnerId == learnerId && e.RemovedAtUtc == null && !l.IsArchived
        select e.SchoolClassId;
}