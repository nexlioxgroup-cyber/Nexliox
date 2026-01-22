#!/bin/bash

# Smoke test script

set -e

echo "Running smoke tests for Search & Discovery Service..."

# Check if service is running
echo "Checking service health..."
curl -f http://localhost:3000/health || {
    echo "Service health check failed"
    exit 1
}

# Check search endpoint
echo "Testing search endpoint..."
curl -f "http://localhost:3000/search?q=test" || {
    echo "Search endpoint test failed"
    exit 1
}

# Check autocomplete endpoint
echo "Testing autocomplete endpoint..."
curl -f "http://localhost:3000/search/autocomplete?q=tes" || {
    echo "Autocomplete endpoint test failed"
    exit 1
}

# Check trending endpoint
echo "Testing trending endpoint..."
curl -f "http://localhost:3000/discovery/trending?scope=global" || {
    echo "Trending endpoint test failed"
    exit 1
}

echo "All smoke tests passed!"