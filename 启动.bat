@echo off
cd /d "%~dp0"

start "Backend" cmd /k "cd /d %~dp0server && node index.js"
timeout /t 3 /nobreak >nul
start "Frontend" cmd /k "cd /d %~dp0client && npm run dev"
timeout /t 3 /nobreak >nul
start "" http://localhost:5173
