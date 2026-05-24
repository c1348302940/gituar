@echo off
chcp 65001 >nul
title 停止吉他学习服务

echo.
echo   🛑 正在停止服务...
echo.

taskkill /FI "WINDOWTITLE eq 吉他-后端*" /F 2>nul
taskkill /FI "WINDOWTITLE eq 吉他-前端*" /F 2>nul

REM 确保 3001 和 5173 端口的 node 进程被关闭
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3001" ^| findstr "LISTENING"') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do taskkill /F /PID %%a 2>nul

echo.
echo   ✅ 服务已停止
echo.

timeout /t 3 /nobreak >nul
