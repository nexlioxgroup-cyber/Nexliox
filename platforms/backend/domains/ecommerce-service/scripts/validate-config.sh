#!/bin/bash

# Configuration validation script for E-Commerce Service

set -e

echo "Validating configuration..."

# Check required environment variables
required_vars=(
  "NODE_ENV"
  "PORT"
  "DB_HOST"
  "DB_PORT"
  "DB_NAME"
  "DB_USER"
  "REDIS_HOST"
  "REDIS_PORT"
  "JWT_SECRET"
)

missing_vars=()

for var in "${required_vars[@]}"; do
  if [ -z "${!var}" ]; then
    missing_vars+=("$var")
  fi
done

if [ ${#missing_vars[@]} -ne 0 ]; then
  echo "Error: Missing required environment variables:"
  for var in "${missing_vars[@]}"; do
    echo "  - $var"
  done
  exit 1
fi

echo "Required environment variables are set!"

# Validate environment variable formats
if ! [[ "$PORT" =~ ^[0-9]+$ ]]; then
  echo "Error: PORT must be a number"
  exit 1
fi

if ! [[ "$DB_PORT" =~ ^[0-9]+$ ]]; then
  echo "Error: DB_PORT must be a number"
  exit 1
fi

if ! [[ "$REDIS_PORT" =~ ^[0-9]+$ ]]; then
  echo "Error: REDIS_PORT must be a number"
  exit 1
fi

echo "Environment variable formats are valid!"

# Validate NODE_ENV value
if [[ "$NODE_ENV" != "development" && "$NODE_ENV" != "production" && "$NODE_ENV" != "test" ]]; then
  echo "Error: NODE_ENV must be one of: development, production, test"
  exit 1
fi

echo "NODE_ENV value is valid!"

# Check database connectivity
echo "Checking database connectivity..."
# In a real implementation, we would test the actual database connection
# For now, we'll just check if the host is reachable
if command -v nc &> /dev/null; then
  if ! nc -z "$DB_HOST" "$DB_PORT"; then
    echo "Warning: Cannot reach database at $DB_HOST:$DB_PORT"
  else
    echo "Database is reachable!"
  fi
else
  echo "Warning: nc command not available, skipping database connectivity test"
fi

# Check Redis connectivity
echo "Checking Redis connectivity..."
if command -v nc &> /dev/null; then
  if ! nc -z "$REDIS_HOST" "$REDIS_PORT"; then
    echo "Warning: Cannot reach Redis at $REDIS_HOST:$REDIS_PORT"
  else
    echo "Redis is reachable!"
  fi
else
  echo "Warning: nc command not available, skipping Redis connectivity test"
fi

# Validate JWT secret
if [ ${#JWT_SECRET} -lt 32 ]; then
  echo "Warning: JWT_SECRET should be at least 32 characters for security"
fi

echo "Configuration validation completed successfully!"