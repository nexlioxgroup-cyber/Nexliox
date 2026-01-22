#!/bin/bash

# Validate configuration script for Social Graph Service

echo "Validating Social Graph Service configuration..."

# Check if required environment variables are set
required_vars=("DATABASE_URL" "JWT_SECRET")

missing_vars=()
for var in "${required_vars[@]}"; do
  if [[ -z "${!var}" ]]; then
    missing_vars+=("$var")
  fi
done

if [[ ${#missing_vars[@]} -gt 0 ]]; then
  echo "Error: Missing required environment variables:"
  for var in "${missing_vars[@]}"; do
    echo "  - $var"
  done
  exit 1
fi

echo "Configuration validation passed!"
exit 0