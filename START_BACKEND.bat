@echo off
REM Construction ERP Backend Startup Script
REM This script ensures clean startup of the Spring Boot backend

echo ========================================
echo Construction ERP Backend Startup
echo ========================================
echo.

REM Check if port 8080 is already in use
echo [1/5] Checking port 8080...
netstat -ano | findstr ":8080" | findstr "LISTENING" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo Port 8080 is already in use. Killing existing Java processes...
    taskkill /F /IM java.exe >nul 2>&1
    timeout /t 3 /nobreak >nul
    echo Processes cleared.
) else (
    echo Port 8080 is available.
)
echo.

REM Check MySQL connection
echo [2/5] Checking MySQL connection...
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -proot -e "SELECT 1;" construction_erp >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: MySQL is not running or connection failed!
    echo Please start MySQL Server and try again.
    pause
    exit /b 1
)
echo MySQL connection OK.
echo.

REM Clean compile
echo [3/5] Compiling project...
cd /d "d:\Files\Constructions\backend"
call mvn clean compile -q
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Compilation failed!
    pause
    exit /b 1
)
echo Compilation successful.
echo.

REM Start Spring Boot
echo [4/5] Starting Spring Boot application...
echo Log file: d:\Files\Constructions\backend\startup.log
echo.
start /B cmd /c "mvn spring-boot:run -Dmaven.test.skip=true 2>&1 | tee startup.log"

REM Wait for application to start
echo [5/5] Waiting for application to start...
set /a counter=0
set /a maxwait=60

:wait_loop
timeout /t 2 /nobreak >nul
set /a counter+=2

netstat -ano | findstr ":8080" | findstr "LISTENING" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Backend started successfully!
    echo ========================================
    echo API: http://localhost:8080
    echo Health: http://localhost:8080/actuator/health
    echo API Docs: http://localhost:8080/swagger-ui.html
    echo.
    echo Press any key to open health check in browser...
    pause >nul
    start http://localhost:8080/actuator/health
    exit /b 0
)

if %counter% GEQ %maxwait% (
    echo.
    echo ERROR: Application did not start within %maxwait% seconds!
    echo Check startup.log for errors.
    pause
    exit /b 1
)

echo Still waiting... (%counter%s/%maxwait%s)
goto wait_loop
