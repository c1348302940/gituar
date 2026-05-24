$host.UI.RawUI.WindowTitle = "Guitar Study"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

Write-Host ""
Write-Host "   Guitar Study App - Starting..." -ForegroundColor Cyan
Write-Host ""

Write-Host "   [1/2] Starting backend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\server'; node index.js"

Start-Sleep -Seconds 3

Write-Host "   [2/2] Starting frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$scriptDir\client'; npm run dev"

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "   Ready! Open http://localhost:5173" -ForegroundColor Green
Write-Host ""

Start-Process "http://localhost:5173"
