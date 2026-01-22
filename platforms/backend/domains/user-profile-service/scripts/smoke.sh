#!/bin/bash

# Smoke test script for User Profile Service
# Tests basic functionality and health checks

set -e

echo "Running smoke tests for User Profile Service..."

# Configuration
SERVICE_URL=${SERVICE_URL:-"http://localhost:3001"}
HEALTH_ENDPOINT="$SERVICE_URL/health"
METRICS_ENDPOINT="$SERVICE_URL/metrics"

# Check if service is running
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

# Test metrics endpoint
METRICS_RESPONSE=$(curl -f -s "$METRICS_ENDPOINT")
if [ $? -eq 0 ]; then
  echo "✅ Metrics endpoint accessible"
else
  echo "❌ Metrics endpoint failed"
  exit 1
fi

# Test creating a profile
echo "Testing profile creation..."
PROFILE_DATA='{"userId": "test-user-123", "handle": "testuser", "displayName": "Test User", "bio": "This is a test user"}'
CREATE_PROFILE_RESPONSE=$(curl -f -s -X POST "$SERVICE_URL/profiles" \
  -H "Content-Type: application/json" \
  -d "$PROFILE_DATA")

if [ $? -eq 0 ]; then
  echo "✅ Profile creation successful"
  PROFILE_ID=$(echo "$CREATE_PROFILE_RESPONSE" | jq -r '.id')
  echo "Created profile with ID: $PROFILE_ID"
else
  echo "❌ Profile creation failed"
  echo "Response: $CREATE_PROFILE_RESPONSE"
  exit 1
fi

# Test retrieving the profile
if [ ! -z "$PROFILE_ID" ]; then
  GET_PROFILE_RESPONSE=$(curl -f -s "$SERVICE_URL/profiles/$PROFILE_ID")
  if [ $? -eq 0 ]; then
    echo "✅ Profile retrieval successful"
  else
    echo "❌ Profile retrieval failed"
    exit 1
  fi
fi

# Test updating the profile
if [ ! -z "$PROFILE_ID" ]; then
  UPDATE_DATA='{"displayName": "Updated Test User", "bio": "This is an updated test user"}'
  UPDATE_PROFILE_RESPONSE=$(curl -f -s -X PATCH "$SERVICE_URL/profiles/$PROFILE_ID" \
    -H "Content-Type: application/json" \
    -d "$UPDATE_DATA")
    
  if [ $? -eq 0 ]; then
    echo "✅ Profile update successful"
  else
    echo "❌ Profile update failed"
    exit 1
  fi
fi

# Test documentation endpoint
DOCS_RESPONSE=$(curl -f -s "$SERVICE_URL/documentation/json")
if [ $? -eq 0 ]; then
  echo "✅ Documentation endpoint accessible"
else
  echo "❌ Documentation endpoint failed"
  exit 1
fi

echo "=========================================="
echo "✅ Smoke tests completed successfully"