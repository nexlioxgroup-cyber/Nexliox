@echo off
REM Smoke test script for User Settings & Privacy Service

echo Running smoke tests for User Settings & Privacy Service...

REM Check if service is running
echo Checking service health...
curl -f http://localhost:8080/health
if %errorlevel% neq 0 (
    echo Service health check failed
    exit /b 1
)

REM Check if service returns proper 401 for protected endpoints
echo Checking authentication enforcement...
curl -s -o nul -w "%%{http_code}" http://localhost:8080/settings > temp.txt
set /p response_code=<temp.txt
del temp.txt
if "%response_code%" neq "401" (
    echo Authentication not properly enforced on /settings endpoint (got %response_code%, expected 401)
    exit /b 1
)

REM Check if service returns proper 404 for unknown routes
echo Checking 404 handling...
curl -s -o nul -w "%%{http_code}" http://localhost:8080/nonexistent > temp.txt
set /p response_code=<temp.txt
del temp.txt
if "%response_code%" neq "404" (
    echo 404 handling not working properly (got %response_code%, expected 404)
    exit /b 1
)

echo Smoke tests passed!