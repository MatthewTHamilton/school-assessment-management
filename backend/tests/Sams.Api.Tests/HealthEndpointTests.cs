namespace Sams.Api.Tests;

public class HealthEndpointTests(SamsWebApplicationFactory factory) : IClassFixture<SamsWebApplicationFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Health_ReturnsHealthy()
    {
        var response = await _client.GetAsync("/health");
        response.EnsureSuccessStatusCode();
    }
}