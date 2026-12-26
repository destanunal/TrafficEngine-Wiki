@echo off
cd /d "%~dp0"
where node >nul 2>nul
if not errorlevel 1 (
 node scripts\panel.mjs
) else (
 powershell.exe -NoProfile -Command "$runtime=Get-AppxPackage -Name '*CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1; & (Join-Path $runtime.InstallLocation 'dependencies\node\bin\node.exe') scripts/panel.mjs"
)
if errorlevel 1 pause
