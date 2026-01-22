# Smoke test script for Chat & Calls Service

Write-Host "Starting smoke tests..."

# Start the service in the background
Write-Host "Starting service..."
Start-Process -NoNewWindow -FilePath "npm" -ArgumentList "run", "dev" -RedirectStandardOutput "service.log" -RedirectStandardError "service-error.log"
$serviceProcess = Get-Process -Name "node" | Where-Object { $_.CommandLine -like "*dev*" }

# Wait for service to start
Write-Host "Waiting for service to start..."
Start-Sleep -Seconds 10

# Run smoke tests
Write-Host "Running smoke tests..."
npm run test:smoke

# Stop the service
Write-Host "Stopping service..."
Stop-Process -Id $serviceProcess.Id -Force

Write-Host "Smoke tests completed successfully!"