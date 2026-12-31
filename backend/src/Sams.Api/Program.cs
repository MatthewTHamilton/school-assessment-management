using Microsoft.EntityFrameworkCore;
using Sams.Api.Middleware;
using Sams.Api.Services;
using Sams.Infrastructure.Persistence;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<SamsDbContext>(options =>
{
    if (builder.Environment.IsEnvironment("Testing"))
    {
        var testingConnection = builder.Configuration.GetConnectionString("Testing")
            ?? "DataSource=:memory:";
        options.UseSqlite(testingConnection);
    }
    else
    {
        var connectionString = builder.Configuration.GetConnectionString("Default")
            ?? throw new InvalidOperationException("Connection string 'Default' is not configured.");
        options.UseNpgsql(connectionString);
    }
});

builder.Services.AddScoped<ReferenceDataService>();
builder.Services.AddScoped<SchoolClassService>();
builder.Services.AddScoped<LearnerService>();
builder.Services.AddScoped<EnrolmentService>();
builder.Services.AddScoped<AssessmentService>();
builder.Services.AddScoped<AssignmentService>();
builder.Services.AddScoped<MarkService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularDev", policy =>
        policy.WithOrigins("http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod());
});

if (!builder.Environment.IsEnvironment("Testing"))
{
    builder.Services.AddHealthChecks()
        .AddDbContextCheck<SamsDbContext>();
}
else
{
    builder.Services.AddHealthChecks();
}

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseMiddleware<ExceptionHandlingMiddleware>();
app.UseCors("AngularDev");
app.UseHttpsRedirection();
app.MapControllers();
app.MapHealthChecks("/health");

if (!app.Environment.IsEnvironment("Testing"))
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<SamsDbContext>();
    await db.Database.MigrateAsync();
    await ReferenceDataSeeder.SeedAsync(db);
}

app.Run();

public partial class Program;