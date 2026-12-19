# new-worktree.ps1: create an agent worktree from origin/main with working dependencies.
#
# Why this exists: on Windows, `npm ci` inside a fresh git worktree fails with ENOTEMPTY
# (drizzle-orm/bun-sqlite), so agents could not run tests there. This script creates the
# worktree and links its node_modules to the main checkout's install (a directory junction,
# so no copy and no second install). The junction is removed before the worktree is removed.
#
# Usage (from the main checkout):
#   .\scripts\new-worktree.ps1 -Slug my-task
# Then, inside ..\apds-my-task:
#   node_modules\.bin\vitest.cmd run <file> --pool=threads
# The default forks pool can be killed on Windows (exit 143); threads works.
#
# Cleanup, before `git worktree remove`:
#   cmd /c rmdir node_modules        (removes the link only, never the target)

param(
  [Parameter(Mandatory = $true)]
  [ValidatePattern('^[a-z0-9][a-z0-9-]*$')]
  [string]$Slug
)

$ErrorActionPreference = 'Stop'

# The first entry of `git worktree list` is the main checkout, wherever this runs from.
# show-toplevel would return the current worktree, whose node_modules may not exist.
$mainRoot = (git worktree list --porcelain | Select-Object -First 1) -replace '^worktree ', ''
$mainRoot = $mainRoot.Trim()
$target = Join-Path (Split-Path $mainRoot -Parent) "apds-$Slug"
$branch = "agent/$Slug"

if (Test-Path $target) {
  throw "Worktree folder already exists: $target"
}

git fetch origin
if ($LASTEXITCODE -ne 0) { throw 'git fetch failed' }

git worktree add $target -b $branch origin/main
if ($LASTEXITCODE -ne 0) { throw "git worktree add failed for $branch" }

$mainModules = Join-Path $mainRoot 'node_modules'
if (-not (Test-Path $mainModules)) {
  throw "No node_modules in the main checkout ($mainRoot). Run npm ci there first."
}

$link = Join-Path $target 'node_modules'
cmd /c "mklink /J `"$link`" `"$mainModules`"" | Out-Host
if ($LASTEXITCODE -ne 0) { throw 'mklink failed' }

Write-Output "Worktree ready: $target (branch $branch)"
Write-Output "Tests: node_modules\.bin\vitest.cmd run <file> --pool=threads"
