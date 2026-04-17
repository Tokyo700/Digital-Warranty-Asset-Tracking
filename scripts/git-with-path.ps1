# Prepend Git to PATH for this PowerShell session, then run git (fixes "git is not recognized").
param(
    [Parameter(ValueFromRemainingArguments = $true)]
    [string[]] $GitArgs
)

$GitCmd = "C:\Program Files\Git\cmd"
$GitExe = Join-Path $GitCmd "git.exe"

if (-not (Test-Path $GitExe)) {
    Write-Error "Git not found at $GitExe. Install: https://git-scm.com/download/win"
    exit 1
}

if ($env:Path -notlike "*${GitCmd}*") {
    $env:Path = "${GitCmd};${env:Path}"
}

if ($GitArgs.Count -eq 0) {
    & $GitExe --version
} else {
    & $GitExe @GitArgs
}
