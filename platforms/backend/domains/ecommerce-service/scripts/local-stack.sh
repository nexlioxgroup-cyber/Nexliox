#!/bin/bash

# Local development stack script for E-Commerce Service

set -e

echo "Starting local development stack..."

# Check if Docker is available
if ! command -v docker &> /dev/null; then
  echo "Error: Docker is not installed or not in PATH"
  exit 1
fi

# Create docker-compose.yml for local development
cat > docker-compose.local.yml << EOF
version: '3.8'
services:
  ecommerce-service:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - PORT=3000
      - DB_HOST=postgresql
      - DB_PORT=5432
      - DB_NAME=ecommerce_service
      - DB_USER=postgres
      - DB_PASSWORD=postgres
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - JWT_SECRET=local-development-secret
      - CORS_ORIGIN=*
    depends_on:
      - postgresql
      - redis
    volumes:
      - .:/app
      - /app/node_modules
    networks:
      - ecommerce-local

  postgresql:
    image: postgres:13
    environment:
      - POSTGRES_DB=ecommerce_service
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
    volumes:
      - postgresql_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - ecommerce-local

  redis:
    image: redis:6
    ports:
      - "6379:6379"
    networks:
      - ecommerce-local

volumes:
  postgresql_data:

networks:
  ecommerce-local:
EOF

# Start the stack
docker-compose -f docker-compose.local.yml up -d

echo "Local development stack started successfully!"
echo "E-Commerce Service is available at http://localhost:3000"
echo "PostgreSQL is available at localhost:5432"
echo "Redis is available at localhost:6379"