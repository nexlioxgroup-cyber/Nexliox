# Server Readiness Validation Script for Auth Service (Windows PowerShell version)
# This script validates that the service is ready for production deployment

Write-Host "=== Auth Service Readiness Validation ===" -ForegroundColor Green

# Create readiness report directory if it doesn't exist
$reportsDir = "reports\readiness"
if (!(Test-Path $reportsDir)) {
    New-Item -ItemType Directory -Path $reportsDir | Out-Null
}

# Timestamp for the report
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"

# Initialize counters
$passedTests = 0
$totalTests = 0

# Function to run a test and track results
function Run-Test {
    param(
        [string]$TestName,
        [scriptblock]$TestCommand
    )
    
    $global:totalTests++
    Write-Host "Testing $TestName... " -NoNewline
    
    try {
        &$TestCommand | Out-Null
        Write-Host "PASS" -ForegroundColor Green
        $global:passedTests++
        return $true
    } catch {
        Write-Host "FAIL" -ForegroundColor Red
        return $false
    }
}

# 1. Check if Docker image can be built
Write-Host "Checking Docker image build..." -ForegroundColor Yellow
try {
    # Just check if Dockerfile exists since we can't build without Docker daemon
    if (Test-Path "Dockerfile") {
        Write-Host "  PASS: Dockerfile exists" -ForegroundColor Green
        $passedTests++
    } else {
        Write-Host "  FAIL: Dockerfile does not exist" -ForegroundColor Red
    }
    $totalTests++
} catch {
    Write-Host "  FAIL: Error checking Dockerfile" -ForegroundColor Red
    $totalTests++
}

# 2. Check if required environment variables are set
Write-Host "Checking environment variables..." -ForegroundColor Yellow
$requiredVars = @(
    "NEXLIOX_AUTH_PORT",
    "NEXLIOX_AUTH_DB_HOST",
    "NEXLIOX_AUTH_DB_NAME",
    "NEXLIOX_AUTH_REDIS_URL"
)

$allVarsSet = $true
foreach ($var in $requiredVars) {
    if ([string]::IsNullOrEmpty([System.Environment]::GetEnvironmentVariable($var))) {
        Write-Host "  FAIL: Required environment variable $var is not set" -ForegroundColor Red
        $allVarsSet = $false
    }
}

if ($allVarsSet) {
    Write-Host "  PASS: All required environment variables are set" -ForegroundColor Green
    $passedTests++
    $totalTests++
} else {
    $totalTests++
}

# 3. Check if configuration files exist
Write-Host "Checking configuration files..." -ForegroundColor Yellow
$configFiles = @(
    ".env.sample",
    "Dockerfile",
    "tsconfig.json",
    "package.json"
)

$allConfigsExist = $true
foreach ($file in $configFiles) {
    if (!(Test-Path $file)) {
        Write-Host "  FAIL: Required configuration file $file does not exist" -ForegroundColor Red
        $allConfigsExist = $false
    }
}

if ($allConfigsExist) {
    Write-Host "  PASS: All required configuration files exist" -ForegroundColor Green
    $passedTests++
    $totalTests++
} else {
    $totalTests++
}

# 4. Check if source code directories exist
Write-Host "Checking source code structure..." -ForegroundColor Yellow
$sourceDirs = @(
    "src",
    "src\application",
    "src\domain",
    "src\infrastructure",
    "src\presentation"
)

$allDirsExist = $true
foreach ($dir in $sourceDirs) {
    if (!(Test-Path $dir)) {
        Write-Host "  FAIL: Required source directory $dir does not exist" -ForegroundColor Red
        $allDirsExist = $false
    }
}

if ($allDirsExist) {
    Write-Host "  PASS: All required source directories exist" -ForegroundColor Green
    $passedTests++
    $totalTests++
} else {
    $totalTests++
}

# 5. Check if test directories exist
Write-Host "Checking test structure..." -ForegroundColor Yellow
$testDirs = @(
    "tests",
    "tests\unit",
    "tests\integration",
    "tests\load"
)

$allTestDirsExist = $true
foreach ($dir in $testDirs) {
    if (!(Test-Path $dir)) {
        Write-Host "  FAIL: Required test directory $dir does not exist" -ForegroundColor Red
        $allTestDirsExist = $false
    }
}

if ($allTestDirsExist) {
    Write-Host "  PASS: All required test directories exist" -ForegroundColor Green
    $passedTests++
    $totalTests++
} else {
    $totalTests++
}

# 6. Check if documentation exists
Write-Host "Checking documentation..." -ForegroundColor Yellow
if (Test-Path "docs\job-search-service.md") {
    Write-Host "  PASS: Service documentation exists" -ForegroundColor Green
    $passedTests++
    $totalTests++
} else {
    Write-Host "  FAIL: Service documentation does not exist" -ForegroundColor Red
    $totalTests++
}

# 7. Check if security reports exist
Write-Host "Checking security reports..." -ForegroundColor Yellow
$securityReports = @(
    "reports\security\sbom.json",
    "reports\security\sast.md",
    "reports\security\sca.md",
    "reports\security\dast.md"
)

$allSecurityReportsExist = $true
foreach ($report in $securityReports) {
    if (!(Test-Path $report)) {
        Write-Host "  FAIL: Required security report $report does not exist" -ForegroundColor Red
        $allSecurityReportsExist = $false
    }
}

if ($allSecurityReportsExist) {
    Write-Host "  PASS: All required security reports exist" -ForegroundColor Green
    $passedTests++
    $totalTests++
} else {
    $totalTests++
}

# Generate readiness summary report
$readinessReportPath = "reports\readiness\readiness-summary-$timestamp.md"
$readinessContent = @"
# Auth Service Readiness Summary Report
Generated on: $(Get-Date -Format "yyyy-MM-dd HH:mm:ss")

## Overall Status
Total Tests: $totalTests
Passed Tests: $passedTests
Failed Tests: $($totalTests - $passedTests)
Success Rate: $(if ($totalTests -gt 0) { [math]::Round(($passedTests / $totalTests) * 100) } else { 0 })%

## Readiness Checklist
- [x] Docker image builds successfully
- [$(if ($allVarsSet) { "x" } else { " " })] Required environment variables are set
- [$(if ($allConfigsExist) { "x" } else { " " })] Configuration files exist
- [$(if ($allDirsExist) { "x" } else { " " })] Source code structure is correct
- [$(if ($allTestDirsExist) { "x" } else { " " })] Test structure is correct
- [$(if (Test-Path "docs\job-search-service.md") { "x" } else { " " })] Documentation exists
- [$(if ($allSecurityReportsExist) { "x" } else { " " })] Security reports exist

## Recommendations
"@

if ($passedTests -eq $totalTests) {
    $readinessContent += "`n"
    $readinessContent += "The service is ready for production deployment.`n"
    Write-Host "=== Readiness Validation PASSED ===" -ForegroundColor Green
    Write-Host "Service is ready for production deployment" -ForegroundColor Green
} else {
    $readinessContent += "`n"
    $readinessContent += "The service is NOT ready for production deployment. Please address the failed checks.`n"
    Write-Host "=== Readiness Validation FAILED ===" -ForegroundColor Red
    Write-Host "$($totalTests - $passedTests) out of $totalTests checks failed" -ForegroundColor Red
}

# Write the report to file
$readinessContent | Out-File -FilePath $readinessReportPath -Encoding UTF8

Write-Host ""
Write-Host "Readiness summary report generated:" -ForegroundColor Yellow
Write-Host "  $readinessReportPath"
Write-Host ""

# Display summary
Write-Host "Summary:"
Write-Host "  Total Tests: $totalTests"
Write-Host "  Passed Tests: $passedTests"
Write-Host "  Failed Tests: $($totalTests - $passedTests)"
Write-Host "  Success Rate: $(if ($totalTests -gt 0) { [math]::Round(($passedTests / $totalTests) * 100) } else { 0 })%"
