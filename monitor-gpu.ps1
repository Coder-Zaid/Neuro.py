# Simple GPU Monitoring Script
Write-Host "Monitoring GPU usage - Press Ctrl+C to stop" -ForegroundColor Yellow
Write-Host "===========================================" -ForegroundColor Gray

while ($true) {
    $timestamp = Get-Date -Format "HH:mm:ss"
    $stats = nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits
    $gpuUsage = [int]$stats.Trim()
    
    if ($gpuUsage -gt 0) {
        Write-Host "[$timestamp] GPU: $gpuUsage% - ACTIVE" -ForegroundColor Green
    } else {
        Write-Host "[$timestamp] GPU: $gpuUsage% - IDLE" -ForegroundColor Red
    }
    
    Start-Sleep -Seconds 1
}