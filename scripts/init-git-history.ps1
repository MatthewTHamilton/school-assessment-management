# Creates review-friendly initial commit history. Run from repo root:
#   pwsh -File scripts/init-git-history.ps1

$ErrorActionPreference = 'Stop'
$git = 'C:\Program Files\Git\bin\git.exe'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

if (-not (Test-Path $git)) { throw 'Git not found.' }

function Git {
  param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Args)
  & $git -c user.name='SAMS Portfolio' -c user.email='sams-dev@localhost' @Args
  if ($LASTEXITCODE -ne 0) { throw "git $($Args -join ' ') failed ($LASTEXITCODE)" }
}

function Commit {
  param([string]$Message, [string[]]$Paths)
  Git add -- @Paths
  Git commit -m $Message
}

if (-not (Test-Path .git)) {
  Git init -b main
}

$hasCommits = $false
try {
  $null = & $git -c user.name='x' -c user.email='x@y' rev-parse HEAD 2>$null
  if ($LASTEXITCODE -eq 0) { $hasCommits = $true }
} catch {}
if ($hasCommits) {
  throw 'Repository already has commits. Aborting to avoid rewriting history.'
}

Commit 'chore: scaffold monorepo with Docker and metadata' @(
  '.gitignore', '.editorconfig', 'LICENSE', 'docker-compose.yml', 'README.md', 'Sams.sln',
  'COMMIT_HISTORY.md', 'scripts/init-git-history.ps1'
)

Commit 'feat(domain): add entities and assignment compatibility rules' @('backend/src/Sams.Domain')
Commit 'feat(infra): add EF Core persistence, configurations, and migration' @('backend/src/Sams.Infrastructure')

$programPath = 'backend/src/Sams.Api/Program.cs'
$devPath = 'backend/src/Sams.Api/appsettings.Development.json'
$programFull = Get-Content -Raw $programPath
$devFull = Get-Content -Raw $devPath

$programPgOnly = @'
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
'@

Set-Content -NoNewline $programPath $programPgOnly
Set-Content -NoNewline $devPath '{"Logging":{"LogLevel":{"Default":"Debug","Microsoft.AspNetCore":"Information"}}}'

Commit 'feat(api): add REST API, services, and Problem Details errors' @('backend/src/Sams.Api')

Set-Content -NoNewline $programPath $programFull
Set-Content -NoNewline $devPath $devFull

Commit 'test(api): add integration tests with SQLite test host' @('backend/tests')

$webConfigPaths = @(
  'frontend/package.json', 'frontend/package-lock.json', 'frontend/angular.json',
  'frontend/tsconfig.json', 'frontend/tsconfig.app.json', 'frontend/tsconfig.spec.json',
  'frontend/proxy.conf.json', 'frontend/.editorconfig', 'frontend/.prettierrc', 'frontend/.gitignore',
  'frontend/README.md', 'frontend/public'
)
if (Test-Path 'frontend/.vscode') { $webConfigPaths += 'frontend/.vscode' }
Commit 'chore(web): add Angular 22 project configuration' $webConfigPaths

$pathsTheme = @{
  'frontend/src/app/core/app-shell.ts' = (Get-Content -Raw 'frontend/src/app/core/app-shell.ts')
  'frontend/src/app/app.ts' = (Get-Content -Raw 'frontend/src/app/app.ts')
  'frontend/src/index.html' = (Get-Content -Raw 'frontend/src/index.html')
  'frontend/src/styles.scss' = (Get-Content -Raw 'frontend/src/styles.scss')
}

$preShell = @'
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AlertBanner } from '../shared/alert-banner';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AlertBanner],
  template: `
    <div class="skip-link"><a href="#main">Skip to main content</a></div>
    <div class="layout">
      <nav class="sidebar" aria-label="Primary">
        <p class="brand">SAMS</p>
        <ul>
          <li><a routerLink="/classes" routerLinkActive="active">Classes</a></li>
          <li><a routerLink="/learners" routerLinkActive="active">Learners</a></li>
          <li><a routerLink="/assessments" routerLinkActive="active">Assessments</a></li>
        </ul>
      </nav>
      <main id="main" class="content">
        <app-alert-banner />
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    :host { display: block; min-height: 100vh; }
    .layout { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
    .sidebar { border-right: 1px solid #e0e0e0; padding: 1.5rem 1rem; background: #fafafa; }
    .brand { font-weight: 700; margin: 0 0 1.5rem; }
    ul { list-style: none; margin: 0; padding: 0; }
    a { display: block; padding: 0.5rem 0.75rem; border-radius: 6px; color: inherit; text-decoration: none; }
    a.active, a:hover { background: #e3f2fd; color: #1565c0; }
    .content { padding: 1.5rem clamp(1rem, 3vw, 2.5rem); max-width: 1100px; }
  `,
})
export class AppShell {}
'@

Set-Content -NoNewline 'frontend/src/app/core/app-shell.ts' $preShell
Set-Content -NoNewline 'frontend/src/app/app.ts' @'
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App {}
'@
Set-Content -NoNewline 'frontend/src/index.html' @'
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>School Assessment Management System</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
</head>
<body><app-root></app-root></body>
</html>
'@
$preStyles = @'
*,*::before,*::after{box-sizing:border-box}
body{margin:0;font-family:system-ui,'Segoe UI',Roboto,sans-serif;line-height:1.5;color:#1a1a1a;background:#fff}
a{color:#1565c0}table{width:100%;border-collapse:collapse}
th,td{border-bottom:1px solid #e0e0e0;padding:.65rem .5rem;text-align:left}
.table-wrap{overflow-x:auto}
.btn{display:inline-block;padding:.45rem .9rem;border-radius:6px;border:1px solid #bdbdbd;background:#fff;cursor:pointer;font:inherit;text-decoration:none;color:inherit}
.btn.primary{background:#1565c0;border-color:#1565c0;color:#fff}
.btn.danger{border-color:#c62828;color:#c62828}
input,select,textarea{font:inherit;padding:.4rem .5rem;border:1px solid #bdbdbd;border-radius:4px}
label.checkbox{flex-direction:row;align-items:center;gap:.5rem}
.hint{color:#5c5c5c;font-size:.9rem}.mono{font-family:ui-monospace,monospace;font-size:.85rem}
tr.archived{opacity:.65}tr.row-missing{background:#fff8e1}
'@
Set-Content -NoNewline 'frontend/src/styles.scss' $preStyles

$themeServicePath = 'frontend/src/app/core/theme.service.ts'
$themeServiceBackup = Get-Content -Raw $themeServicePath
Remove-Item $themeServicePath

Commit 'feat(web): add app shell, shared UI, models, and API clients' @(
  'frontend/src/main.ts', 'frontend/src/app/app.config.ts', 'frontend/src/app/app.routes.ts',
  'frontend/src/app/app.ts', 'frontend/src/app/app.spec.ts',
  'frontend/src/app/core/api-error.service.ts', 'frontend/src/app/core/http-error.interceptor.ts',
  'frontend/src/app/core/app-shell.ts',
  'frontend/src/app/shared', 'frontend/src/app/models', 'frontend/src/app/data-access',
  'frontend/src/environments', 'frontend/src/styles.scss', 'frontend/src/index.html'
)

Set-Content -NoNewline $themeServicePath $themeServiceBackup

Commit 'feat(web): add class, learner, assessment, and mark features' @('frontend/src/app/features')
Commit 'docs: add architecture notes, ADR, and GitHub Actions CI' @('docs', '.github')
Commit 'chore(api): enable SQLite for local development without Docker' @(
  'backend/src/Sams.Api/Program.cs', 'backend/src/Sams.Api/appsettings.Development.json'
)

foreach ($p in $pathsTheme.Keys) { Set-Content -NoNewline $p $pathsTheme[$p] }

Commit 'feat(web): add dark mode and accent colour palettes' @(
  'frontend/src/app/core/theme.service.ts',
  'frontend/src/app/core/app-shell.ts',
  'frontend/src/app/app.ts',
  'frontend/src/styles.scss',
  'frontend/src/index.html',
  'frontend/src/app/shared/alert-banner.ts',
  'frontend/src/app/features/marks/mark-sheet.ts',
  'frontend/src/app/features/classes/class-detail.ts',
  'frontend/src/app/features/assessments/assessment-detail.ts'
)

Write-Host "`nCommit history:"
Git log --oneline

# Ensure working tree matches latest themed sources
foreach ($p in $pathsTheme.Keys) { Set-Content -NoNewline $p $pathsTheme[$p] }
Set-Content -NoNewline $programPath $programFull
Set-Content -NoNewline $devPath $devFull
Set-Content -NoNewline $themeServicePath $themeServiceBackup
Git status