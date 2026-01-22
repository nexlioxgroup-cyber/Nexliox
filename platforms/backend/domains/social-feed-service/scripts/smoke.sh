#!/bin/bash

# Smoke test script for Social Feed Service

echo "Running Social Feed Service Smoke Tests..."
echo "=========================================="

# Check if service is running
SERVICE_URL=${SERVICE_URL:-"http://localhost:3002"}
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

# Test database connection by checking if we can create a post
# This would typically be done by checking a specific endpoint
# that verifies database connectivity

# Test creating a post
POST_DATA='{"content": "Smoke test post", "visibility": "public"}'
CREATE_POST_RESPONSE=$(curl -f -s -X POST "$SERVICE_URL/posts" \
  -H "Content-Type: application/json" \
  -d "$POST_DATA")

if [ $? -eq 0 ]; then
  echo "✅ Post creation successful"
  POST_ID=$(echo "$CREATE_POST_RESPONSE" | jq -r '.id')
  echo "Created post with ID: $POST_ID"
else
  echo "❌ Post creation failed"
  echo "Response: $CREATE_POST_RESPONSE"
  exit 1
fi

# Test retrieving the post
if [ ! -z "$POST_ID" ]; then
  GET_POST_RESPONSE=$(curl -f -s "$SERVICE_URL/posts/$POST_ID")
  if [ $? -eq 0 ]; then
    echo "✅ Post retrieval successful"
  else
    echo "❌ Post retrieval failed"
    exit 1
  fi
fi

# Test getting home feed
FEED_RESPONSE=$(curl -f -s "$SERVICE_URL/feeds/me")
if [ $? -eq 0 ]; then
  echo "✅ Feed retrieval successful"
else
  echo "❌ Feed retrieval failed"
  exit 1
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