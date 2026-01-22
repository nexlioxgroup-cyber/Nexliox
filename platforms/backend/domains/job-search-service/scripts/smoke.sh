#!/bin/bash

# Smoke test script for Auth Service

echo "Running Auth Service Smoke Tests..."
echo "==================================="

# Check if service is running
SERVICE_URL=${SERVICE_URL:-"http://localhost:3000"}
HEALTH_ENDPOINT="$SERVICE_URL/health"

echo "Checking service health at $HEALTH_ENDPOINT"

# Wait for service to be ready
for i in {1..30}; do
  if curl -f -s "$HEALTH_ENDPOINT" > /dev/null; then
    echo "✅ Service is responding"
    break
  fi
  echo "Service not ready, retrying... ($i/30)"
  sleep 2
done

# Test health endpoint
HEALTH_RESPONSE=$(curl -f -s "$HEALTH_ENDPOINT")
if [ $? -eq 0 ]; then
  echo "✅ Health endpoint response: $HEALTH_RESPONSE"
else
  echo "❌ Health endpoint failed"
  exit 1
fi

# Test database connection
# This would typically be done by checking a specific endpoint
# that verifies database connectivity

echo "==================================="
echo "✅ Smoke tests completed successfully"
