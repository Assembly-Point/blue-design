@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-worker-secrets.ps1"
exit /b %ERRORLEVEL%
