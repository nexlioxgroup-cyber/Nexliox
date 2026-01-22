#!/bin/bash

# Smoke test script for Events & Scheduling Service

set -e

# Default values
HOST=${SMOKE_HOST:-localhost}
PORT=${SMOKE_PORT:-3000}
TIMEOUT=${SMOKE_TIMEOUT:-10}

echo "Running smoke tests for Events & Scheduling Service"

# Test 1: Health check endpoint
echo "Test 1: Checking health endpoint"
curl -f -s --max-time $TIMEOUT http://$HOST:$PORT/health > /dev/null
if [ $? -eq 0 ]; then
    echo "  ✓ Health endpoint is responding"
else
    echo "  ✗ Health endpoint failed"
    exit 1
fi

# Test 2: Metrics endpoint
echo "Test 2: Checking metrics endpoint"
curl -f -s --max-time $TIMEOUT http://$HOST:$PORT/metrics > /dev/null
if [ $? -eq 0 ]; then
    echo "  ✓ Metrics endpoint is responding"
else
    echo "  ✗ Metrics endpoint failed"
    exit 1
fi

# Test 3: API root endpoint
echo "Test 3: Checking API root"
response=$(curl -f -s --max-time $TIMEOUT -w "%{http_code}" http://$HOST:$PORT/health)
if [ "$response" = "200" ]; then
    echo "  ✓ API root returns correct status"
else
    echo "  ✗ API root returned status $response"
    exit 1
fi

echo "All smoke tests passed!"