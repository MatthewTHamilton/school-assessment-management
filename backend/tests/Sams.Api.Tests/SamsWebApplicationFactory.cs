using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Sams.Infrastructure.Identity;
using Sams.Infrastructure.Persistence;

namespace Sams.Api.Tests;

public class SamsWebApplicationFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private static readonly SemaphoreSlim InitLock = new(1, 1);
    private static bool _initialized;
    private SqliteConnection? _connection;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        const string connectionString = "Data Source=sams_test;Mode=Memory;Cache=Shared";
        _connection = new SqliteConnection(connectionString);
        _connection.Open();

        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:Testing", connectionString);
    }

    public async Task InitializeAsync()
    {
        await InitLock.WaitAsync();
        try
        {
            if (_initialized)
            {
                return;
            }

            using var scope = Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<SamsDbContext>();
            await db.Database.EnsureCreatedAsync();
            await ReferenceDataSeeder.SeedAsync(db);
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
            await IdentitySeeder.SeedAsync(userManager, roleManager);
            _initialized = true;
        }
        finally
        {
            InitLock.Release();
        }
    }

    public new async Task DisposeAsync()
    {
        if (_connection is not null)
        {
            await _connection.DisposeAsync();
        }

        await base.DisposeAsync();
    }
}