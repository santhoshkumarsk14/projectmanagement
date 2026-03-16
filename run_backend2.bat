@echo off
echo === Killing existing Java processes ===
taskkill /F /IM java.exe 2>nul
timeout /t 3 /nobreak >nul

echo === Compiling backend ===
cd /d "d:\Files\Constructions\backend"
call mvn clean compile -q > compile_log.txt 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo COMPILE FAILED
    type compile_log.txt
    exit /b 1
)
echo COMPILE SUCCESS

echo === Starting Spring Boot ===
call mvn spring-boot:run -Dmaven.test.skip=true > startup_log.txt 2>&1
echo EXIT CODE: %ERRORLEVEL%
