#!/bin/bash

# Pre-commit hook for User Settings & Privacy Service

echo "Running pre-commit checks..."

# Run linter
echo "Running linter..."
npm run lint
if [ $? -ne 0 ]; then
    echo "Linting failed. Please fix the issues before committing."
    exit 1
fi

# Run tests
echo "Running tests..."
npm test
if [ $? -ne 0 ]; then
    echo "Tests failed. Please fix the issues before committing."
    exit 1
fi

# Check for secrets
echo "Checking for secrets..."
if command -v detect-secrets &> /dev/null; then
    detect-secrets scan > .secrets.baseline
    if [ $? -ne 0 ]; then
        echo "Secrets detected. Please remove them before committing."
        exit 1
    fi
else
    echo "detect-secrets not found. Skipping secret scan."
fi

# Check for sensitive patterns
echo "Checking for sensitive patterns..."
if grep -r "password\|secret\|key" --include="*.ts" --include="*.js" --include="*.json" src/ --ignore-case; then
    echo "Sensitive patterns found. Please review before committing."
    exit 1
fi

echo "All pre-commit checks passed!"