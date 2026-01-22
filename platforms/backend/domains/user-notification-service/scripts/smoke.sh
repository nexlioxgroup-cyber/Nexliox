#!/bin/bash

# Smoke test script for User Notification Service
# This script performs basic health checks to ensure the service is running correctly

set -e

echo "Running smoke tests for User Notification Service..."

# Check if service is running
echo "Checking service health..."
curl -f http://localhost:3000/health || {
    echo "Service health check failed"
    exit 1
}

echo "Smoke tests passed!"