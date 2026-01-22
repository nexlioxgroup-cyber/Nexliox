#!/bin/bash

# Smoke test script for Community & Live Service

set -e

echo "Running smoke tests for Community & Live Service..."

# Check if service is running
echo "Checking service health..."
curl -f http://localhost:8080/health || { echo "Health check failed"; exit 1; }

echo "Checking environment configuration..."
curl -f http://localhost:8080/validate-config || { echo "Config validation failed"; exit 1; }

echo "Smoke tests passed!"