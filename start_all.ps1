Write-Host "===========================================================" -ForegroundColor Cyan
Write-Host "Starting Pneumonia Detection Federated Learning Environment" -ForegroundColor Cyan
Write-Host "===========================================================" -ForegroundColor Cyan

$PythonExe = "python"
if (Test-Path "C:\pneu_venv\Scripts\python.exe") {
    $PythonExe = "C:\pneu_venv\Scripts\python.exe"
} elseif (Test-Path "venv\Scripts\python.exe") {
    $PythonExe = ".\venv\Scripts\python.exe"
}

# 1. Start Federated Aggregator (Port 5001)
Write-Host "1. Starting Federated Aggregation Server (Port 5001)..." -ForegroundColor Green
Start-Process -NoNewWindow -FilePath $PythonExe -ArgumentList "backend/federated_server.py" -RedirectStandardOutput "federated_server.log"

Start-Sleep -Seconds 2

# 2. Start Enhanced ViT API Backend (Port 5000)
Write-Host "2. Starting Enhanced ViT Backend (Port 5000)..." -ForegroundColor Green
Start-Process -NoNewWindow -FilePath $PythonExe -ArgumentList "backend/enhanced_app.py" -RedirectStandardOutput "enhanced_app.log"

Start-Sleep -Seconds 2

# 3. Start Node.js API Gateway (Port 4000)
Write-Host "3. Starting Node.js API Gateway (Port 4000)..." -ForegroundColor Green
Set-Location -Path "server"
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing Node gateway dependencies..." -ForegroundColor Yellow
    npm install
}
Start-Process -NoNewWindow -FilePath "node" -ArgumentList "index.js" -RedirectStandardOutput "../node_gateway.log"
Set-Location -Path ".."

Start-Sleep -Seconds 2

# 4. Start React Vite Frontend
Write-Host "4. Starting React Enterprise UI..." -ForegroundColor Green
Set-Location -Path "frontend/pneumonia-classifier"
if (-not (Test-Path "node_modules")) {
    Write-Host "Installing Frontend dependencies..." -ForegroundColor Yellow
    npm install
}
Start-Process -NoNewWindow -FilePath "npm.cmd" -ArgumentList "run dev -- --host" -RedirectStandardOutput "../../frontend.log"
Set-Location -Path "..\.."

# 5. Start FL Client Simulator
Write-Host "5. Starting Multi-Hospital Client Simulator (5 clients, 20 rounds)..." -ForegroundColor Green
Start-Process -NoNewWindow -FilePath $PythonExe -ArgumentList "backend/fl_client_simulator.py --clients 5 --rounds 20 --delay 10" -RedirectStandardOutput "simulator.log"

Write-Host "===========================================================" -ForegroundColor Cyan
Write-Host "Full Environment Stack Running Successfully!" -ForegroundColor Cyan
Write-Host "-> Enterprise Web UI: http://localhost:5173 (or http://localhost:3000)" -ForegroundColor Yellow
Write-Host "-> Node.js API Gateway: http://localhost:4000/health" -ForegroundColor Yellow
Write-Host "-> Python ViT Inference: http://localhost:5000/health" -ForegroundColor Yellow
Write-Host "-> Python FL Server: http://localhost:5001/federated/status" -ForegroundColor Yellow
Write-Host "===========================================================" -ForegroundColor Cyan
Write-Host "Logs are being streamed to *.log files in root directory."

Start-Sleep -Seconds 3
Start-Process "http://localhost:5173"
