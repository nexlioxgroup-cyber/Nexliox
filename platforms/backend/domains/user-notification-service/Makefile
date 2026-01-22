# Makefile for User Notification Service

# Variables
SERVICE_NAME = user-notification-service
DOCKER_IMAGE = nexliox/$(SERVICE_NAME)
DOCKER_TAG = latest

# Default target
.PHONY: help
help:
	@echo "Available targets:"
	@echo "  build        - Build the service"
	@echo "  dev          - Run service in development mode"
	@echo "  test         - Run unit tests"
	@echo "  test-watch   - Run tests in watch mode"
	@echo "  lint         - Run linter"
	@echo "  docker-build - Build Docker image"
	@echo "  docker-run   - Run Docker container"
	@echo "  validate     - Validate configuration"
	@echo "  smoke        - Run smoke tests"
	@echo "  clean        - Clean build artifacts"

# Build the service
.PHONY: build
build:
	npm run build

# Run in development mode
.PHONY: dev
dev:
	npm run dev

# Run unit tests
.PHONY: test
test:
	npm test

# Run tests in watch mode
.PHONY: test-watch
test-watch:
	npm run test:watch

# Run linter
.PHONY: lint
lint:
	npm run lint

# Build Docker image
.PHONY: docker-build
docker-build:
	docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .

# Run Docker container
.PHONY: docker-run
docker-run:
	docker run -p 3000:3000 $(DOCKER_IMAGE):$(DOCKER_TAG)

# Validate configuration
.PHONY: validate
validate:
	node dist/scripts/validate-config.js

# Run smoke tests
.PHONY: smoke
smoke:
	./scripts/smoke.sh

# Clean build artifacts
.PHONY: clean
clean:
	rm -rf dist
	rm -rf coverage
	rm -rf node_modules