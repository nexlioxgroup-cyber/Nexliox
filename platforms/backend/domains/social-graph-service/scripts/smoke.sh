#!/bin/bash

# Smoke test script for Social Graph Service

echo "Running smoke tests for Social Graph Service..."

# Check if service is running
if ! nc -z localhost 3003; then
  echo "Error: Service is not running on port 3003"
  exit 1
fi

# Check health endpoint
health_response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3003/health)
if [[ "$health_response" != "200" ]]; then
  echo "Error: Health check failed with status $health_response"
  exit 1
fi

# Check documentation endpoint
docs_response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3003/documentation)
if [[ "$docs_response" != "200" ]]; then
  echo "Warning: Documentation endpoint failed with status $docs_response"
fi

echo "Smoke tests passed!"
exit 0