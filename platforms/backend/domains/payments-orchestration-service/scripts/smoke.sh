#!/bin/bash

# Smoke test script for Payments Orchestration service

set -e

echo "Running smoke tests for Payments Orchestration service..."

# Check if the service is running
echo "Checking service health..."
curl -f http://localhost:3000/health || {
  echo "Service health check failed"
  exit 1
}

# Check if the main endpoint is accessible
echo "Checking main endpoint..."
curl -f http://localhost:3000/ || {
  echo "Main endpoint check failed"
  exit 1
}

echo "All smoke tests passed!"