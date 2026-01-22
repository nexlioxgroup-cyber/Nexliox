#!/bin/bash

# Health check script for Events & Scheduling Service

set -e

# Default values
HOST=${HEALTHCHECK_HOST:-localhost}
PORT=${HEALTHCHECK_PORT:-3000}
TIMEOUT=${HEALTHCHECK_TIMEOUT:-5}

# Perform health check
echo "Checking service health at http://$HOST:$PORT/health"
curl -f -s --max-time $TIMEOUT http://$HOST:$PORT/health > /dev/null

if [ $? -eq 0 ]; then
    echo "Service is healthy"
    exit 0
else
    echo "Service health check failed"
    exit 1
fi