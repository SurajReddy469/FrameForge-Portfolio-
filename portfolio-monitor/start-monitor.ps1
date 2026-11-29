$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
Write-Host "Starting FStack 24/7 Portfolio Watchdog at http://127.0.0.1:4300 ..." -ForegroundColor Green
node src/server.js
