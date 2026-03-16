@echo off
echo === Killing existing Java processes ===
taskkill /F /IM java.exe 2>nul
timeout /t 3 /nobreak >nul

echo === Compiling backend ===
cd /d "d:\Files\Constructions\backend"
call mvn clean compile -q
if %ERRORLEVEL% NEQ 0 (
    echo COMPILE FAILED with exit code %ERRORLEVEL%
    pause
    exit /b 1
)
echo COMPILE SUCCESS

echo === Starting Spring Boot ===
call mvn spring-boot:run -Dmaven.test.skip=true
