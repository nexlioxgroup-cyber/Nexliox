#!/bin/bash

# Smoke test script for Chat & Calls Service
# Tests basic functionality and health checks

set -e

echo "Running smoke tests for Chat & Calls Service..."

# Configuration
SERVICE_HOST=${SERVICE_HOST:-localhost}
SERVICE_PORT=${SERVICE_PORT:-3003}
HEALTH_ENDPOINT="http://${SERVICE_HOST}:${SERVICE_PORT}/health"

# Test 1: Health check
echo "Test 1: Health check"
if curl -f -s -o /dev/null -w "%{http_code}" ${HEALTH_ENDPOINT} | grep -q "200"; then
  echo "  ✓ Health check passed"
else
  echo "  ✗ Health check failed"
  exit 1
fi

# Test 2: Service identification
echo "Test 2: Service identification"
SERVICE_NAME=$(curl -s ${HEALTH_ENDPOINT} | jq -r '.service')
if [ "$SERVICE_NAME" = "chat-calls" ]; then
  echo "  ✓ Service identification passed"
else
  echo "  ✗ Service identification failed: expected 'chat-calls', got '${SERVICE_NAME}'"
  exit 1
fi

# Test 3: Database connectivity (if DATABASE_URL is set)
if [ -n "$DATABASE_URL" ]; then
  echo "Test 3: Database connectivity"
  # This would require a more complex test in a real implementation
  echo "  - Database connectivity test skipped (would require actual DB connection)"
fi

echo "All smoke tests passed!"