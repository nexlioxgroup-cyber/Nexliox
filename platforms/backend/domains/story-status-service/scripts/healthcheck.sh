#!/bin/bash

# Health check script for Story & Status Service

echo "Running health check for Story & Status Service..."

# Default values
SERVICE_URL=${SERVICE_URL:-"http://localhost:3000"}
HEALTH_ENDPOINT="$SERVICE_URL/health"
TIMEOUT=${TIMEOUT:-10}

# Check if service is running
if curl -f -s --max-time $TIMEOUT "$HEALTH_ENDPOINT" > /dev/null; then
  echo "✅ Story & Status Service is healthy"
  exit 0
else
  echo "❌ Story & Status Service health check failed"
  exit 1
fi