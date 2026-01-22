#!/bin/bash

# Smoke test script for Knowledge & Q/A Service

set -e

echo "Running smoke tests for Knowledge & Q/A Service..."

# Check if required environment variables are set
if [[ -z "$NEXLIOX_KNOWLEDGE_QA_SERVICE_HOST" ]]; then
  echo "NEXLIOX_KNOWLEDGE_QA_SERVICE_HOST is not set, using localhost"
  NEXLIOX_KNOWLEDGE_QA_SERVICE_HOST="localhost"
fi

if [[ -z "$NEXLIOX_KNOWLEDGE_QA_SERVICE_PORT" ]; then
  echo "NEXLIOX_KNOWLEDGE_QA_SERVICE_PORT is not set, using 3000"
  NEXLIOX_KNOWLEDGE_QA_SERVICE_PORT="3000"
fi

# Test health endpoint
echo "Testing health endpoint..."
curl -f "http://$NEXLIOX_KNOWLEDGE_QA_SERVICE_HOST:$NEXLIOX_KNOWLEDGE_QA_SERVICE_PORT/health" || {
  echo "Health check failed"
  exit 1
}

# Test readiness endpoint
echo "Testing readiness endpoint..."
curl -f "http://$NEXLIOX_KNOWLEDGE_QA_SERVICE_HOST:$NEXLIOX_KNOWLEDGE_QA_SERVICE_PORT/ready" || {
  echo "Readiness check failed"
  exit 1
}

echo "Smoke tests passed successfully"
exit 0