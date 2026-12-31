# Installs repo-local Git hooks (core.hooksPath). Safe to re-run.
$ErrorActionPreference = 'Stop'
$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
$hooksDir = Join-Path $repoRoot 'scripts\git-hooks'

Push-Location $repoRoot
try {
    git config core.hooksPath 'scripts/git-hooks'
    # Git for Windows needs the hook executable bit in the index; chmod if available.
    $commitMsg = Join-Path $hooksDir 'commit-msg'
    if (Get-Command bash -ErrorAction SilentlyContinue) {
        bash -lc "chmod +x '$($commitMsg -replace '\\','/')'"
    }
    Write-Host "Installed commit hooks from scripts/git-hooks (core.hooksPath set for this repo only)."
    Write-Host "See docs/commit-standards.md"
}
finally {
    Pop-Location
}