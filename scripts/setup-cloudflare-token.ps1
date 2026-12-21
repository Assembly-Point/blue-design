# Creates the CLOUDFLARE_API_TOKEN GitHub secret that the Deploy workflow needs.
# Opens Cloudflare with the permissions prefilled; you click Create, paste the token here, and the script does the rest.
# The token is only held in memory: never written to disk or printed. Safe to re-run.
param([switch]$NoBrowser)
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Set-Location (Join-Path $PSScriptRoot '..')
$rerun = '.\setup-cloudflare-token.bat'
$url = 'https://dash.cloudflare.com/profile/api-tokens?permissionGroupKeys=%5B%7B%22key%22%3A%22workers_scripts%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22workers_kv_storage%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22d1%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22workers_routes%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22account_settings%22%2C%22type%22%3A%22read%22%7D%2C%7B%22key%22%3A%22user_details%22%2C%22type%22%3A%22read%22%7D%2C%7B%22key%22%3A%22memberships%22%2C%22type%22%3A%22read%22%7D%5D&name=blue-design-deploy&accountId=*&zoneId=all'

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { Write-Host 'GitHub CLI (gh) is missing: winget install GitHub.cli'; exit 1 }
& gh auth status *> $null
if ($LASTEXITCODE -ne 0) { Write-Host "Not signed in to GitHub. Run: gh auth login, then $rerun"; exit 1 }

Write-Host ''
Write-Host 'Cloudflare deploy token' -ForegroundColor Cyan
Write-Host ''
Write-Host '  1. Sign in on the page that opens (token name and permissions are prefilled).'
Write-Host '  2. Zone Resources: choose Include > Specific zone > alderoberge.com.'
Write-Host '  3. Click Continue to summary, then Create Token.'
Write-Host '  4. Copy the token (Cloudflare shows it only once) and paste it below.'
Write-Host ''
if ($NoBrowser) { Write-Host $url } else { Start-Process $url }

while ($true) {
  $secure = Read-Host -Prompt 'Paste the token (Enter alone to quit)' -AsSecureString
  $token = (New-Object Net.NetworkCredential('', $secure)).Password.Trim()
  if (-not $token) { Write-Host "Nothing changed. Run again: $rerun"; exit 1 }
  try {
    $check = Invoke-RestMethod -Uri 'https://api.cloudflare.com/client/v4/user/tokens/verify' -Headers @{ Authorization = "Bearer $token" }
    if ($check.result.status -eq 'active') { break }
    Write-Host '  Cloudflare says this token is not active. Try again.' -ForegroundColor Yellow
  } catch {
    Write-Host '  Cloudflare rejected it. Copy the whole token and try again.' -ForegroundColor Yellow
  }
}
Write-Host '  Token is valid.' -ForegroundColor Green

$token | & gh secret set CLOUDFLARE_API_TOKEN | Out-Host
$code = $LASTEXITCODE
$token = $null
if ($code -ne 0) { Write-Host "Could not save the GitHub secret. Run again: $rerun" -ForegroundColor Red; exit 1 }
Write-Host '  Saved as the GitHub secret CLOUDFLARE_API_TOKEN.' -ForegroundColor Green

if ((Read-Host 'Deploy main now? (Y/n)') -notmatch '^[nN]') {
  & gh workflow run deploy.yml --ref main | Out-Host
  if ($LASTEXITCODE -ne 0) { Write-Host 'Could not start the deploy. Run: gh workflow run deploy.yml'; exit 1 }
  Write-Host 'Deploy started. Follow it with: gh run watch'
}
exit 0
