#!/bin/bash

# Video Service Smoke Test Script

set -e  # Exit on any error

echo "🎬 Video Service Smoke Test"
echo "=========================="

# Configuration
SERVICE_URL=${VIDEO_SERVICE_URL:-"http://localhost:3003"}
HEALTH_ENDPOINT="$SERVICE_URL/health"
TEST_VIDEO_ID="test-video-123"

echo "Checking service health..."

# Test 1: Health endpoint
echo "1. Testing health endpoint..."
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_ENDPOINT)
if [ "$HEALTH_RESPONSE" -eq 200 ]; then
    echo "✅ Health check passed"
else
    echo "❌ Health check failed with status $HEALTH_RESPONSE"
    exit 1
fi

# Test 2: Initialize video upload
echo "2. Testing video upload initialization..."
UPLOAD_INIT_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test-token" \
  -d '{
    "filename": "smoke-test-video.mp4",
    "contentType": "video/mp4",
    "size": 1048576
  }' \
  -w "%{http_code}" \
  -o /tmp/upload_init_response.json \
  $SERVICE_URL/videos/upload-init)

if [ "$UPLOAD_INIT_RESPONSE" -eq 201 ]; then
    echo "✅ Video upload initialization passed"
else
    echo "❌ Video upload initialization failed with status $UPLOAD_INIT_RESPONSE"
    exit 1
fi

# Test 3: Get video manifest
echo "3. Testing video manifest retrieval..."
MANIFEST_RESPONSE=$(curl -s -X GET \
  -H "Authorization: Bearer test-token" \
  -w "%{http_code}" \
  -o /tmp/manifest_response.json \
  $SERVICE_URL/videos/$TEST_VIDEO_ID/manifest)

if [ "$MANIFEST_RESPONSE" -eq 200 ] || [ "$MANIFEST_RESPONSE" -eq 404 ]; then
    echo "✅ Video manifest retrieval passed (status: $MANIFEST_RESPONSE)"
else
    echo "❌ Video manifest retrieval failed with status $MANIFEST_RESPONSE"
    exit 1
fi

# Test 4: Request video captions
echo "4. Testing video caption request..."
CAPTION_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer test-token" \
  -w "%{http_code}" \
  -o /tmp/caption_response.json \
  $SERVICE_URL/videos/$TEST_VIDEO_ID/caption-request)

if [ "$CAPTION_RESPONSE" -eq 202 ] || [ "$CAPTION_RESPONSE" -eq 404 ]; then
    echo "✅ Video caption request passed (status: $CAPTION_RESPONSE)"
else
    echo "❌ Video caption request failed with status $CAPTION_RESPONSE"
    exit 1
fi

# Test 5: Get playlist patterns
echo "5. Testing playlist patterns retrieval..."
PLAYLIST_RESPONSE=$(curl -s -X GET \
  -H "Authorization: Bearer test-token" \
  -w "%{http_code}" \
  -o /tmp/playlist_response.json \
  $SERVICE_URL/videos/playlist-patterns)

if [ "$PLAYLIST_RESPONSE" -eq 200 ]; then
    echo "✅ Playlist patterns retrieval passed"
else
    echo "❌ Playlist patterns retrieval failed with status $PLAYLIST_RESPONSE"
    exit 1
fi

echo ""
echo "🎉 All smoke tests passed!"
echo "Video Service is running correctly."