#!/bin/bash

# Smoke test script for Help & Support Service

echo "Running smoke tests for Help & Support Service..."

# Check if the service is running
echo "Checking service health..."
curl -f http://localhost:3000/health || exit 1

echo "Smoke tests passed!"