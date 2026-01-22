#!/bin/bash

# Script to validate Job Search service configuration

echo "Validating Job Search Service Configuration..."
echo "=========================================="

# Check required environment variables
required_vars=(
  "NEXLIOX_JOB_SEARCH_PORT"
  "NEXLIOX_JOB_SEARCH_HOST"
  "NEXLIOX_JOB_SEARCH_DB_HOST"
  "NEXLIOX_JOB_SEARCH_DB_PORT"
  "NEXLIOX_JOB_SEARCH_DB_NAME"
  "NEXLIOX_JOB_SEARCH_DB_USER"
  "NEXLIOX_JOB_SEARCH_REDIS_URL"
  "NEXLIOX_JOB_SEARCH_KAFKA_BROKERS"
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

echo "=========================================="

if [ ${#missing_vars[@]} -eq 0 ]; then
  echo "✅ All required configuration variables are present"
  exit 0
else
  echo "❌ Missing required configuration variables"
  exit 1
fi