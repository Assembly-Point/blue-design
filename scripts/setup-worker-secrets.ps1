# Sets the five Worker secrets for the apds Worker. Run it yourself: nothing here is ever stored in the repo.
# Resumable and idempotent: secrets already set are skipped unless you answer y to replace them.
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

$redirect = 'https://alderoberge.com/design/api/auth/callback'
Write-Host ''
Write-Host 'apds Worker secrets'
Write-Host "Google OAuth redirect URI to register: $redirect"
Write-Host ''

$secrets = @(
  @{ Name = 'GOOGLE_CLIENT_ID';     Hint = 'OAuth web client id';                          Min = 1 },
  @{ Name = 'GOOGLE_CLIENT_SECRET'; Hint = 'OAuth web client secret';                      Min = 1 },
  @{ Name = 'SESSION_SECRET';       Hint = 'at least 32 random characters';                Min = 32 },
  @{ Name = 'ADMIN_EMAILS';         Hint = 'comma separated admin emails';                 Min = 3 },
  @{ Name = 'ALLOWED_EMAILS';       Hint = 'comma separated emails allowed to sign in';    Min = 3 }
)

function Get-ExistingSecrets {
  $raw = (& npx.cmd wrangler secret list --format json 2>$null | Out-String)
  try { return @($raw | ConvertFrom-Json | ForEach-Object { $_ } | ForEach-Object { $_.name }) }
  catch { return @() }
}

function Read-Plain([string]$prompt) {
  $s = Read-Host -Prompt $prompt -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

$existing = Get-ExistingSecrets
$failed = @()
foreach ($item in $secrets) {
  $name = $item.Name
  if ($existing -contains $name) {
    $again = Read-Host "$name is already set. Replace it? (y/N)"
    if ($again -notmatch '^[yY]') { Write-Host "  skipped $name"; continue }
  }
  while ($true) {
    $value = Read-Plain "$name ($($item.Hint))"
    if ($value.Length -ge $item.Min) { break }
    Write-Host "  Too short: $name needs at least $($item.Min) characters. Try again."
  }
  $value | & npx.cmd wrangler secret put $name | Out-Host
  if ($LASTEXITCODE -ne 0) { $failed += $name; Write-Host "  FAILED: $name" } else { Write-Host "  set $name" }
  $value = $null
}

Write-Host ''
if ($failed.Count -gt 0) {
  Write-Host ('Not set: ' + ($failed -join ', '))
  Write-Host 'Run again: .\setup-secrets.bat'
  exit 1
}
Write-Host 'All secrets are set. Redeploy is not needed: secrets apply to the next request.'
exit 0
