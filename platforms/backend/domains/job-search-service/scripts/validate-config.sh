#!/bin/bash

# Script to validate Auth service configuration

echo "Validating Auth Service Configuration..."
echo "====================================="

# Check required environment variables
required_vars=(
  "NEXLIOX_AUTH_PORT"
  "NEXLIOX_AUTH_HOST"
  "NEXLIOX_AUTH_DB_HOST"
  "NEXLIOX_AUTH_DB_PORT"
  "NEXLIOX_AUTH_DB_NAME"
  "NEXLIOX_AUTH_DB_USER"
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

echo "====================================="

if [ ${#missing_vars[@]} -eq 0 ]; then
  echo "✅ All required configuration variables are present"
  exit 0
else
  echo "❌ Missing required configuration variables"
  exit 1
fi
