@echo off
chcp 65001 >nul
title 吉他学习助手

cd /d "%~dp0"

echo.
echo   🎸 正在启动吉他学习助手...
echo.

echo   [1/2] 启动后端服务...
start "吉他-后端" cmd /c "cd /d %~dp0server && node index.js"

echo   [2/2] 启动前端服务...
timeout /t 2 /nobreak >nul

start "吉他-前端" cmd /c "cd /d %~dp0client && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo   ✅ 启动完成！
echo   📱 打开浏览器访问: http://localhost:5173
echo.
echo   关闭此窗口不会停止服务，请到任务栏关闭对应的命令行窗口。
echo.

timeout /t 5 /nobreak >nul
