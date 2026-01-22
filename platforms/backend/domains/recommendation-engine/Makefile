# Makefile for Recommendation Engine Service

# Variables
SERVICE_NAME = recommendation-engine
PORT = 3000

# Default target
.PHONY: help
help:
	@echo "Recommendation Engine Service Makefile"
	@echo "Usage:"
	@echo "  make install     - Install dependencies"
	@echo "  make build       - Build the service"
	@echo "  make start       - Start the service"
	@echo "  make dev         - Start the service in development mode"
	@echo "  make test        - Run tests"
	@echo "  make lint        - Run linter"
	@echo "  make format      - Format code"
	@echo "  make clean       - Clean build artifacts"
	@echo "  make docker-build - Build Docker image"
	@echo "  make docker-run  - Run Docker container"

# Install dependencies
.PHONY: install
install:
	npm install

# Build the service
.PHONY: build
build:
	npm run build

# Start the service
.PHONY: start
start:
	npm start

# Start the service in development mode
.PHONY: dev
dev:
	npm run dev

# Run tests
.PHONY: test
test:
	npm test

# Run tests with coverage
.PHONY: test-coverage
test-coverage:
	npm run test:coverage

# Run linter
.PHONY: lint
lint:
	npm run lint

# Format code
.PHONY: format
format:
	npm run format

# Clean build artifacts
.PHONY: clean
clean:
	rm -rf dist node_modules

# Build Docker image
.PHONY: docker-build
docker-build:
	docker build -t ${SERVICE_NAME}:latest .

# Run Docker container
.PHONY: docker-run
docker-run:
	docker run -p ${PORT}:${PORT} ${SERVICE_NAME}:latest

# Run smoke tests
.PHONY: smoke-test
smoke-test:
	@echo "Running smoke tests..."
	@curl -f http://localhost:${PORT}/health || exit 1
	@echo "Smoke tests passed!"