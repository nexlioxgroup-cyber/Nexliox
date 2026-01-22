#!/bin/bash

# Script to verify the Recommendation Engine service structure

echo "Verifying Recommendation Engine service structure..."

# Check required directories
REQUIRED_DIRS=(
  "src"
  "src/application"
  "src/domain"
  "src/infrastructure"
  "src/presentation"
  "src/bootstrap"
  "src/background-jobs"
  "api"
  "config"
  "deployments"
  "migrations"
  "observability"
  "scripts"
  "tests"
)

for dir in "${REQUIRED_DIRS[@]}"; do
  if [ ! -d "$dir" ]; then
    echo "ERROR: Directory $dir is missing"
    exit 1
  fi
done

# Check required files
REQUIRED_FILES=(
  "package.json"
  "tsconfig.json"
  "Dockerfile"
  "Makefile"
  "README.md"
  "healthcheck.js"
  ".env.sample"
  "jest.config.js"
)

for file in "${REQUIRED_FILES[@]}"; do
  if [ ! -f "$file" ]; then
    echo "ERROR: File $file is missing"
    exit 1
  fi
done

echo "All required directories and files are present!"
echo "Structure verification completed successfully."