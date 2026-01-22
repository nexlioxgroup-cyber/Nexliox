# Makefile for Social Graph Service

# Variables
NODE_ENV ?= development
PORT ?= 3003

# Install dependencies
install:
	npm install

# Build the application
build:
	npm run build

# Run the application in development mode
dev:
	npm run dev

# Run the application in production mode
start:
	npm start

# Run linting
lint:
	npm run lint

# Run all tests
test:
	npm test

# Run unit tests
test-unit:
	npm run test:unit

# Run integration tests
test-integration:
	npm run test:integration

# Run end-to-end tests
test-e2e:
	npm run test:e2e

# Run database migrations
migrate:
	npm run migrate up

# Validate configuration
validate:
	npm run validate

# Docker build
docker-build:
	docker build -t nexliox/social-graph-service .

# Docker run
docker-run:
	docker run -p $(PORT):$(PORT) nexliox/social-graph-service

# Clean build artifacts
clean:
	rm -rf dist/
	rm -rf node_modules/

# Help
help:
	@echo "Available targets:"
	@echo "  install          - Install dependencies"
	@echo "  build            - Build the application"
	@echo "  dev              - Run in development mode"
	@echo "  start            - Run in production mode"
	@echo "  lint             - Run linting"
	@echo "  test             - Run all tests"
	@echo "  test-unit        - Run unit tests"
	@echo "  test-integration - Run integration tests"
	@echo "  test-e2e         - Run end-to-end tests"
	@echo "  migrate          - Run database migrations"
	@echo "  validate         - Validate configuration"
	@echo "  docker-build     - Build Docker image"
	@echo "  docker-run       - Run Docker container"
	@echo "  clean            - Clean build artifacts"
	@echo "  help             - Show this help message"