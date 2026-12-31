using Sams.Domain.Rules;

namespace Sams.Api.Tests;

public class DomainRulesTests
{
    [Fact]
    public void AssignmentCompatibility_MatchesGradeAndSubject()
    {
        Assert.True(AssignmentCompatibility.AreCompatible(1, 2, 1, 2));
        Assert.False(AssignmentCompatibility.AreCompatible(1, 2, 1, 3));
        Assert.False(AssignmentCompatibility.AreCompatible(1, 2, 2, 2));
    }
}