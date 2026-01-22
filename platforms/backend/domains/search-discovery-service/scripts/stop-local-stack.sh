#!/bin/bash

# Stop local development stack script

set -e

echo "Stopping local development stack for Search & Discovery Service..."

# Stop and remove containers
echo "Stopping containers..."
docker stop search-discovery-postgres || true
docker stop search-discovery-redis || true
docker stop search-discovery-elasticsearch || true
docker stop search-discovery-kafka || true

echo "Removing containers..."
docker rm search-discovery-postgres || true
docker rm search-discovery-redis || true
docker rm search-discovery-elasticsearch || true
docker rm search-discovery-kafka || true

echo "Local development stack stopped successfully!"