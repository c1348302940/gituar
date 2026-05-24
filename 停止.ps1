Write-Host "`n   🛑 正在停止服务...`n" -ForegroundColor Red

Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
    $_.MainWindowTitle -match "吉他" -or $_.MainWindowTitle -eq ""
} | Stop-Process -Force

# Kill any process on ports 3001 and 5173
$ports = @(3001, 5173)
foreach ($port in $ports) {
    $conn = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($conn) {
        $conn | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
    }
}

Write-Host "   ✅ 服务已停止`n" -ForegroundColor Green
Start-Sleep -Seconds 2
