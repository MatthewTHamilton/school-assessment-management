using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Sams.Api.Models.Auth;
using Sams.Api.Models.SchoolClasses;
using Sams.Domain.Enums;

namespace Sams.Api.Tests;

public class SchoolClassEndpointTests(SamsWebApplicationFactory factory) : IClassFixture<SamsWebApplicationFactory>
{
    private readonly HttpClient _client = factory.CreateClient();
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        Converters = { new JsonStringEnumConverter() },
    };

    [Fact]
    public async Task CreateAndGetSchoolClass_ReturnsMatchingDetails()
    {
        await TestAuth.AuthenticateAsAdminAsync(_client);

        var teacherResponse = await _client.PostAsJsonAsync(
            "/api/v1/users",
            new CreateUserRequest(
                "teacher-test@sams.local",
                "Teacher123!",
                "Test Teacher",
                UserRole.Teacher,
                null));

        teacherResponse.EnsureSuccessStatusCode();

        var users = await _client.GetFromJsonAsync<List<UserSummaryResponse>>("/api/v1/users", JsonOptions);
        Assert.NotNull(users);
        var teacherId = users.First(u => u.Role == UserRole.Teacher).Id;

        var years = await _client.GetFromJsonAsync<List<AcademicYearRef>>("/api/v1/academic-years");
        var grades = await _client.GetFromJsonAsync<List<GradeRef>>("/api/v1/grades");
        var subjects = await _client.GetFromJsonAsync<List<SubjectRef>>("/api/v1/subjects");

        Assert.NotNull(years);
        Assert.NotNull(grades);
        Assert.NotNull(subjects);

        var year2027 = years.First(y => y.Year == 2027);
        var grade10 = grades.First(g => g.Level == 10);
        var it = subjects.First(s => s.Name == "Information Technology");

        var createResponse = await _client.PostAsJsonAsync(
            "/api/v1/school-classes",
            new CreateSchoolClassRequest("Grade 10 IT A", year2027.Id, grade10.Id, it.Id, teacherId));

        createResponse.EnsureSuccessStatusCode();
        var created = await createResponse.Content.ReadFromJsonAsync<SchoolClassDetailDto>(JsonOptions);
        Assert.NotNull(created);
        Assert.Equal("Grade 10 IT A", created.Name);
        Assert.Equal(2027, created.AcademicYear);
        Assert.Equal(teacherId, created.TeacherId);

        var getResponse = await _client.GetAsync($"/api/v1/school-classes/{created.Id}");
        getResponse.EnsureSuccessStatusCode();
        var fetched = await getResponse.Content.ReadFromJsonAsync<SchoolClassDetailDto>(JsonOptions);
        Assert.NotNull(fetched);
        Assert.Equal(created.Id, fetched.Id);
        Assert.Equal("Information Technology", fetched.SubjectName);
    }

    private sealed record AcademicYearRef(int Id, int Year, bool IsArchived);
    private sealed record GradeRef(int Id, int Level, string DisplayName);
    private sealed record SubjectRef(int Id, string Name, string? Code);
}