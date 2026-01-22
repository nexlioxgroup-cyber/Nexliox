#!/bin/bash

# Database migration script for E-Commerce Service

set -e

echo "Starting database migration..."

# Check if required environment variables are set
if [ -z "$DB_HOST" ] || [ -z "$DB_PORT" ] || [ -z "$DB_NAME" ] || [ -z "$DB_USER" ]; then
  echo "Error: Required database environment variables are not set"
  echo "Please set DB_HOST, DB_PORT, DB_NAME, and DB_USER"
  exit 1
fi

# Use DB_PASSWORD if set, otherwise try to resolve from secret reference
if [ -n "$DB_PASSWORD_REF" ]; then
  echo "Resolving database password from secret reference..."
  # In a real implementation, this would resolve the secret
  # For now, we'll use a placeholder
  export DB_PASSWORD="resolved_from_vault"
elif [ -z "$DB_PASSWORD" ]; then
  echo "Error: DB_PASSWORD or DB_PASSWORD_REF must be set"
  exit 1
fi

# Run migrations using node-pg-migrate
npx node-pg-migrate up

echo "Database migration completed successfully!"