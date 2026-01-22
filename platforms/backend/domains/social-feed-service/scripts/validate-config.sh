#!/bin/bash

# Script to validate Social Feed service configuration

echo "Validating Social Feed Service Configuration..."
echo "=============================================="

# Check required environment variables
required_vars=(
  "PORT"
  "HOST"
  "DATABASE_URL"
  "KAFKA_BROKERS"
)

missing_vars=()

for var in "${required_vars[@]}"; do
  if [ -z "${!var}" ]; then
    echo "❌ Missing required environment variable: $var"
    missing_vars+=("$var")
  else
    echo "✅ $var: ${!var}"
  fi
done

echo "=============================================="

if [ ${#missing_vars[@]} -eq 0 ]; then
  echo "✅ All required configuration variables are present"
  exit 0
else
  echo "❌ Missing required configuration variables"
  exit 1
fi