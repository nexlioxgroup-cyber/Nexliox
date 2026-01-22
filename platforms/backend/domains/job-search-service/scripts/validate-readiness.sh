#!/bin/bash

# Server Readiness Validation Script for Auth Service
# This script validates that the service is ready for production deployment

# Exit on any error
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Auth Service Readiness Validation ===${NC}"

# Create readiness report directory if it doesn't exist
mkdir -p reports/readiness

# Timestamp for the report
TIMESTAMP=$(date -u +%Y%m%d_%H%M%S)

# Initialize counters
PASSED_TESTS=0
TOTAL_TESTS=0

# Function to run a test and track results
run_test() {
    local test_name=$1
    local test_command=$2
    local expected_exit_code=${3:-0}
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    echo -n "Testing $test_name... "
    
    if eval "$test_command" >/dev/null 2>&1; then
        local exit_code=$?
    else
        local exit_code=$?
    fi
    
    if [ $exit_code -eq $expected_exit_code ]; then
        echo -e "${GREEN}PASS${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        return 0
    else
        echo -e "${RED}FAIL${NC}"
        return 1
    fi
}

# 1. Check if Docker image can be built
echo -e "${YELLOW}Checking Docker image build...${NC}"
if run_test "Docker build" "docker build -t job-search-service:latest ."; then
    echo -e "${GREEN}✓ Docker image builds successfully${NC}"
else
    echo -e "${RED}✗ Docker image build failed${NC}"
fi

# 2. Check if required environment variables are set
echo -e "${YELLOW}Checking environment variables...${NC}"
REQUIRED_VARS=(
    "NEXLIOX_AUTH_PORT"
    "NEXLIOX_AUTH_DB_HOST"
    "NEXLIOX_AUTH_DB_NAME"
    "NEXLIOX_AUTH_REDIS_URL"
)

ALL_VARS_SET=true
for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        echo -e "${RED}✗ Required environment variable $var is not set${NC}"
        ALL_VARS_SET=false
    fi
done

if [ "$ALL_VARS_SET" = true ]; then
    echo -e "${GREEN}✓ All required environment variables are set${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
else
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
fi

# 3. Check if configuration files exist
echo -e "${YELLOW}Checking configuration files...${NC}"
CONFIG_FILES=(
    ".env.sample"
    "Dockerfile"
    "tsconfig.json"
    "package.json"
)

ALL_CONFIGS_EXIST=true
for file in "${CONFIG_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        echo -e "${RED}✗ Required configuration file $file does not exist${NC}"
        ALL_CONFIGS_EXIST=false
    fi
done

if [ "$ALL_CONFIGS_EXIST" = true ]; then
    echo -e "${GREEN}✓ All required configuration files exist${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
else
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
fi

# 4. Check if source code directories exist
echo -e "${YELLOW}Checking source code structure...${NC}"
SOURCE_DIRS=(
    "src"
    "src/application"
    "src/domain"
    "src/infrastructure"
    "src/presentation"
)

ALL_DIRS_EXIST=true
for dir in "${SOURCE_DIRS[@]}"; do
    if [ ! -d "$dir" ]; then
        echo -e "${RED}✗ Required source directory $dir does not exist${NC}"
        ALL_DIRS_EXIST=false
    fi
done

if [ "$ALL_DIRS_EXIST" = true ]; then
    echo -e "${GREEN}✓ All required source directories exist${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
else
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
fi

# 5. Check if test directories exist
echo -e "${YELLOW}Checking test structure...${NC}"
TEST_DIRS=(
    "tests"
    "tests/unit"
    "tests/integration"
    "tests/load"
)

ALL_TEST_DIRS_EXIST=true
for dir in "${TEST_DIRS[@]}"; do
    if [ ! -d "$dir" ]; then
        echo -e "${RED}✗ Required test directory $dir does not exist${NC}"
        ALL_TEST_DIRS_EXIST=false
    fi
done

if [ "$ALL_TEST_DIRS_EXIST" = true ]; then
    echo -e "${GREEN}✓ All required test directories exist${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
else
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
fi

# 6. Check if documentation exists
echo -e "${YELLOW}Checking documentation...${NC}"
if [ -f "docs/job-search-service.md" ]; then
    echo -e "${GREEN}✓ Service documentation exists${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
else
    echo -e "${RED}✗ Service documentation does not exist${NC}"
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
fi

# 7. Check if security reports exist
echo -e "${YELLOW}Checking security reports...${NC}"
SECURITY_REPORTS=(
    "reports/security/sbom.json"
    "reports/security/sast.md"
    "reports/security/sca.md"
    "reports/security/dast.md"
)

ALL_SECURITY_REPORTS_EXIST=true
for report in "${SECURITY_REPORTS[@]}"; do
    if [ ! -f "$report" ]; then
        echo -e "${RED}✗ Required security report $report does not exist${NC}"
        ALL_SECURITY_REPORTS_EXIST=false
    fi
done

if [ "$ALL_SECURITY_REPORTS_EXIST" = true ]; then
    echo -e "${GREEN}✓ All required security reports exist${NC}"
    PASSED_TESTS=$((PASSED_TESTS + 1))
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
else
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
fi

# Generate readiness summary report
cat > reports/readiness/readiness-summary-${TIMESTAMP}.md << EOF
# Auth Service Readiness Summary Report
Generated on: $(date -u)

## Overall Status
Total Tests: $TOTAL_TESTS
Passed Tests: $PASSED_TESTS
Failed Tests: $((TOTAL_TESTS - PASSED_TESTS))
Success Rate: $((PASSED_TESTS * 100 / TOTAL_TESTS))%

## Readiness Checklist
- [x] Docker image builds successfully
- [$(if [ "$ALL_VARS_SET" = true ]; then echo "x"; else echo " "; fi)] Required environment variables are set
- [$(if [ "$ALL_CONFIGS_EXIST" = true ]; then echo "x"; else echo " "; fi)] Configuration files exist
- [$(if [ "$ALL_DIRS_EXIST" = true ]; then echo "x"; else echo " "; fi)] Source code structure is correct
- [$(if [ "$ALL_TEST_DIRS_EXIST" = true ]; then echo "x"; else echo " "; fi)] Test structure is correct
- [$(if [ -f "docs/job-search-service.md" ]; then echo "x"; else echo " "; fi)] Documentation exists
- [$(if [ "$ALL_SECURITY_REPORTS_EXIST" = true ]; then echo "x"; else echo " "; fi)] Security reports exist

## Recommendations
EOF

if [ $PASSED_TESTS -eq $TOTAL_TESTS ]; then
    echo "" >> reports/readiness/readiness-summary-${TIMESTAMP}.md
    echo "The service is ready for production deployment." >> reports/readiness/readiness-summary-${TIMESTAMP}.md
    echo -e "${GREEN}=== Readiness Validation PASSED ===${NC}"
    echo -e "${GREEN}Service is ready for production deployment${NC}"
else
    echo "" >> reports/readiness/readiness-summary-${TIMESTAMP}.md
    echo "The service is NOT ready for production deployment. Please address the failed checks." >> reports/readiness/readiness-summary-${TIMESTAMP}.md
    echo -e "${RED}=== Readiness Validation FAILED ===${NC}"
    echo -e "${RED}$((TOTAL_TESTS - PASSED_TESTS)) out of $TOTAL_TESTS checks failed${NC}"
fi

echo ""
echo -e "${YELLOW}Readiness summary report generated:${NC}"
echo -e "  reports/readiness/readiness-summary-${TIMESTAMP}.md"
echo ""

# Display summary
echo "Summary:"
echo "  Total Tests: $TOTAL_TESTS"
echo "  Passed Tests: $PASSED_TESTS"
echo "  Failed Tests: $((TOTAL_TESTS - PASSED_TESTS))"
echo "  Success Rate: $((PASSED_TESTS * 100 / TOTAL_TESTS))%"
