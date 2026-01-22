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

# Check if service returns proper 401 for protected endpoints
echo "Checking authentication enforcement..."
response_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/settings)
if [ "$response_code" != "401" ]; then
    echo "Authentication not properly enforced on /settings endpoint (got $response_code, expected 401)"
    exit 1
fi

# Check if service returns proper 404 for unknown routes
echo "Checking 404 handling..."
response_code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080/nonexistent)
if [ "$response_code" != "404" ]; then
    echo "404 handling not working properly (got $response_code, expected 404)"
    exit 1
fi

echo "Smoke tests passed!"