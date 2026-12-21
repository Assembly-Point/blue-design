@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-cloudflare-token.ps1" %*
exit /b %ERRORLEVEL%
