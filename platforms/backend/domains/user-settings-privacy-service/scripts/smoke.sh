#!/bin/bash

# Smoke test script for User Settings & Privacy Service

set -e

echo "Running smoke tests for User Settings & Privacy Service..."

# Check if service is running
echo "Checking service health..."
curl -f http://localhost:8080/health || {
    echo "Service health check failed"
    exit 1
}

echo "Checking environment configuration..."
node dist/scripts/validate-config.js || {
    echo "Environment configuration validation failed"
    exit 1
}

echo "Smoke tests passed!"