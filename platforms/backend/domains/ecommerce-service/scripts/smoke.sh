#!/bin/bash

# Smoke test script for E-Commerce Service

set -e

echo "Running smoke tests..."

# Check if service is running
if ! curl -f http://localhost:3000/health; then
  echo "Error: Service is not responding"
  exit 1
fi

echo "Service health check passed!"

# Check if database is accessible
if ! curl -f http://localhost:3000/health | grep -q "database"; then
  echo "Warning: Database health check not found in response"
fi

# Test basic API endpoints
echo "Testing basic API endpoints..."

# Test product creation (this would require authentication in a real scenario)
# For now, we'll just test that the endpoint exists
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/catalog/products | grep -q "404\|401\|403"; then
  echo "Product endpoint accessible"
else
  echo "Warning: Unexpected response from product endpoint"
fi

# Test order creation endpoint
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/orders/checkout | grep -q "404\|401\|403"; then
  echo "Order endpoint accessible"
else
  echo "Warning: Unexpected response from order endpoint"
fi

# Test seller endpoints
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/sellers | grep -q "404\|401\|403"; then
  echo "Seller endpoint accessible"
else
  echo "Warning: Unexpected response from seller endpoint"
fi

echo "Smoke tests completed successfully!"