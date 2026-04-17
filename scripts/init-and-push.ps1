# Initialize repo and push to GitHub (uses full Git path so PATH issues don't break).
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$Git = "C:\Program Files\Git\cmd\git.exe"

if (-not (Test-Path $Git)) {
    Write-Error "Install Git for Windows: https://git-scm.com/download/win"
    exit 1
}

$name = & $Git -C $Root config user.name 2>$null
$email = & $Git -C $Root config user.email 2>$null
if (-not $name -or -not $email) {
    Write-Host "Git needs your name and email (one-time). Run:" -ForegroundColor Yellow
    Write-Host '  git config --global user.name "Your Name"'
    Write-Host '  git config --global user.email "you@example.com"'
    Write-Host "Or use this folder only (no --global):"
    Write-Host "  cd `"$Root`""
    Write-Host '  & `"$Git`" config user.name "Your Name"'
    Write-Host '  & `"$Git`" config user.email "you@example.com"'
    exit 1
}

Set-Location $Root

if (-not (Test-Path (Join-Path $Root ".git"))) {
    & $Git init
}

& $Git add .
$status = & $Git status --porcelain
if (-not $status) {
    Write-Host "Nothing new to commit." -ForegroundColor Yellow
} else {
    & $Git commit -m "Digital Warranty and asset tracking app"
}

& $Git branch -M main 2>$null

$remoteUrl = "git@github.com:Tokyo700/Digital-Warranty-Asset-Tracking.git"
$remotes = @(& $Git remote 2>$null)
$hasOrigin = $remotes -contains "origin"

if ($hasOrigin) {
    & $Git remote set-url origin $remoteUrl
} else {
    & $Git remote add origin $remoteUrl
}

Write-Host "Pushing to origin main..." -ForegroundColor Cyan
& $Git push -u origin main
Write-Host "Done." -ForegroundColor Green
