# scripts/backup_db.ps1
# Nightly Automated PostgreSQL Database Backup with 30-Day Retention
# For LearnersKart Enterprise CRM

param (
    [string]$DbName = "learnerskart_crm",
    [string]$DbPort = "5433",
    [string]$DbUser = "postgres",
    [string]$BackupDir = "C:\Users\sanju\learnerskart_backups",
    [int]$RetentionDays = 30
)

$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " LearnersKart CRM - Automated Database Backup Script       " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
    Write-Host "Created backup directory: $BackupDir" -ForegroundColor Yellow
}

$Timestamp = (Get-Date).ToString("yyyyMMdd_HHmmss")
$BackupFile = Join-Path $BackupDir "$($DbName)_backup_$Timestamp.sql"

$pgDumpPath = "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe"
if (-not (Test-Path $pgDumpPath)) {
    $pgDumpPath = "pg_dump"
}

Write-Host "Executing pg_dump for database [$DbName] on port [$DbPort]..." -ForegroundColor Green
& $pgDumpPath -U $DbUser -p $DbPort -F p -b -v -f $BackupFile $DbName

if (Test-Path $BackupFile) {
    $fileSizeMB = [math]::Round(((Get-Item $BackupFile).Length / 1MB), 2)
    Write-Host "Backup created successfully: $BackupFile ($fileSizeMB MB)" -ForegroundColor Green
} else {
    Write-Error "Backup failed: File not found after pg_dump execution."
}

# Retention policy: remove backups older than $RetentionDays
Write-Host "Enforcing $RetentionDays-day retention policy..." -ForegroundColor Cyan
$cutoffDate = (Get-Date).AddDays(-$RetentionDays)
$purgedFiles = Get-ChildItem -Path $BackupDir -Filter "$($DbName)_backup_*.sql" | Where-Object { $_.LastWriteTime -lt $cutoffDate }

foreach ($oldFile in $purgedFiles) {
    Remove-Item $oldFile.FullName -Force
    Write-Host "Purged expired backup: $($oldFile.Name)" -ForegroundColor DarkGray
}

Write-Host "Backup process completed successfully." -ForegroundColor Green
