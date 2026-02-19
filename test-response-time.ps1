$sessionId = [guid]::NewGuid().ToString()

Write-Host "Starting AI response test..." -ForegroundColor Yellow
Write-Host "Session ID: $sessionId`n" -ForegroundColor Gray

$body = @{
    message = "Hi"
    stream = $false
} | ConvertTo-Json

$start = Get-Date

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8787/api/chat/$sessionId/chat" -Method POST -Headers @{'Content-Type'='application/json'} -Body $body -ErrorAction Stop
    
    $end = Get-Date
    $duration = ($end - $start).TotalSeconds
    
    Write-Host "`n========== RESULTS ==========" -ForegroundColor Green
    
    if ($response.data.messages) {
        $lastMessage = $response.data.messages | Where-Object { $_.role -eq 'assistant' } | Select-Object -Last 1
        Write-Host "AI Reply: $($lastMessage.content)" -ForegroundColor Cyan
    }
    
    Write-Host "`nResponse Time: $([math]::Round($duration, 2)) seconds" -ForegroundColor Yellow
    Write-Host "============================`n" -ForegroundColor Green
    
} catch {
    $end = Get-Date
    $duration = ($end - $start).TotalSeconds
    Write-Host "`n========== ERROR ==========" -ForegroundColor Red
    Write-Host "Failed after $([math]::Round($duration, 2)) seconds" -ForegroundColor Yellow
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "============================`n" -ForegroundColor Red
}

# Check GPU usage
Write-Host "GPU Status:" -ForegroundColor Yellow
$gpuStats = nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader
Write-Host "$gpuStats" -ForegroundColor Cyan
