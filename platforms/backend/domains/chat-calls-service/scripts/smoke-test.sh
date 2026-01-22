#!/bin/bash

# Smoke test script for Chat & Calls Service

set -e

echo "Starting smoke tests..."

# Start the service in the background
echo "Starting service..."
npm run dev > /dev/null 2>&1 &
SERVICE_PID=$!

# Wait for service to start
echo "Waiting for service to start..."
sleep 10

# Run smoke tests
echo "Running smoke tests..."
npm run test:smoke

# Stop the service
echo "Stopping service..."
kill $SERVICE_PID

echo "Smoke tests completed successfully!"