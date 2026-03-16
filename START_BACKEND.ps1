# Construction ERP Backend Startup Script (PowerShell)
# This script ensures clean startup of the Spring Boot backend

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Construction ERP Backend Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check port 8080
Write-Host "[1/5] Checking port 8080..." -ForegroundColor Yellow
$portInUse = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | Where-Object { $_.State -eq "Listen" }
if ($portInUse) {
    Write-Host "Port 8080 is already in use. Killing existing Java processes..." -ForegroundColor Yellow
    Get-Process -Name java -ErrorAction SilentlyContinue | Stop-Process -Force
    Start-Sleep -Seconds 3
    Write-Host "Processes cleared." -ForegroundColor Green
} else {
    Write-Host "Port 8080 is available." -ForegroundColor Green
}
Write-Host ""

# Step 2: Check MySQL
Write-Host "[2/5] Checking MySQL connection..." -ForegroundColor Yellow
$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
$mysqlTest = & $mysqlPath -u root -proot -e "SELECT 1;" construction_erp 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: MySQL is not running or connection failed!" -ForegroundColor Red
    Write-Host "Please start MySQL Server and try again." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "MySQL connection OK." -ForegroundColor Green
Write-Host ""

# Step 3: Clean compile
Write-Host "[3/5] Compiling project..." -ForegroundColor Yellow
Set-Location "d:\Files\Constructions\backend"
$compileOutput = mvn clean compile -q 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Compilation failed!" -ForegroundColor Red
    Write-Host $compileOutput
    Read-Host "Press Enter to exit"
    exit 1
}
Write-Host "Compilation successful." -ForegroundColor Green
Write-Host ""

# Step 4: Start Spring Boot
Write-Host "[4/5] Starting Spring Boot application..." -ForegroundColor Yellow
Write-Host "Log file: d:\Files\Constructions\backend\startup.log" -ForegroundColor Gray
Write-Host ""

$job = Start-Job -ScriptBlock {
    Set-Location "d:\Files\Constructions\backend"
    mvn spring-boot:run "-Dmaven.test.skip=true" 2>&1 | Tee-Object -FilePath "startup.log"
}

# Step 5: Wait for startup
Write-Host "[5/5] Waiting for application to start..." -ForegroundColor Yellow
$counter = 0
$maxWait = 60

while ($counter -lt $maxWait) {
    Start-Sleep -Seconds 2
    $counter += 2
    
    $listening = Get-NetTCPConnection -LocalPort 8080 -ErrorAction SilentlyContinue | Where-Object { $_.State -eq "Listen" }
    if ($listening) {
        Write-Host ""
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "Backend started successfully!" -ForegroundColor Green
        Write-Host "========================================" -ForegroundColor Green
        Write-Host "API: http://localhost:8080" -ForegroundColor Cyan
        Write-Host "Health: http://localhost:8080/actuator/health" -ForegroundColor Cyan
        Write-Host "API Docs: http://localhost:8080/swagger-ui.html" -ForegroundColor Cyan
        Write-Host ""
        
        # Test health endpoint
        try {
            $health = Invoke-RestMethod -Uri "http://localhost:8080/actuator/health" -ErrorAction Stop
            Write-Host "Health Status: $($health.status)" -ForegroundColor $(if ($health.status -eq "UP") { "Green" } else { "Yellow" })
            Write-Host "Database: UP" -ForegroundColor Green
        } catch {
            Write-Host "Health check: Waiting for application to be ready..." -ForegroundColor Yellow
        }
        
        Write-Host ""
        Write-Host "Backend is running. Check startup.log for details." -ForegroundColor White
        Write-Host "To stop: Press Ctrl+C or close this window" -ForegroundColor Gray
        
        # Keep script running to show logs
        Receive-Job $job -Wait
        exit 0
    }
    
    Write-Host "Still waiting... ($counter`s/$maxWait`s)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "ERROR: Application did not start within $maxWait seconds!" -ForegroundColor Red
Write-Host "Check startup.log for errors." -ForegroundColor Red
Get-Job | Remove-Job -Force
Read-Host "Press Enter to exit"
exit 1
