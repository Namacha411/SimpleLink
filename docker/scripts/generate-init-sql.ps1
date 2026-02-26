# supabase/migrations/ を結合して Docker Compose init SQL を生成
$ErrorActionPreference = 'Stop'

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$MigrationsDir = Join-Path $ScriptDir '..\..\supabase\migrations'
$Output = Join-Path $ScriptDir '..\volumes\db\init\data.sql'

$MigrationsDir = Resolve-Path $MigrationsDir
$OutputDir = Split-Path -Parent $Output

if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir | Out-Null
}

$SqlFiles = Get-ChildItem -Path $MigrationsDir -Filter '*.sql' | Sort-Object Name

if ($SqlFiles.Count -eq 0) {
    Write-Error "No .sql files found in $MigrationsDir"
    exit 1
}

$Combined = $SqlFiles | ForEach-Object { Get-Content $_.FullName -Raw }
$Combined -join "`n" | Set-Content -Path $Output -Encoding UTF8 -NoNewline

Write-Host "Generated $Output from supabase/migrations/"
