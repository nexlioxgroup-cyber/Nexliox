# Makefile for Story & Status Service

# Variables
SERVICE_NAME = story-status-service
DOCKER_IMAGE = nexliox/$(SERVICE_NAME)
DOCKER_TAG = latest

# Default target
.PHONY: help
help:
	@echo "Story & Status Service Makefile"
	@echo ""
	@echo "Usage:"
	@echo "  make install        Install dependencies"
	@echo "  make build          Build the service"
	@echo "  make start          Start the service locally"
	@echo "  make test           Run tests"
	@echo "  make test-unit      Run unit tests"
	@echo "  make test-int       Run integration tests"
	@echo "  make coverage       Run tests with coverage"
	@echo "  make lint           Run linter"
	@echo "  make docker-build   Build Docker image"
	@echo "  make docker-run     Run Docker container"
	@echo "  make clean          Clean build artifacts"

# Install dependencies
.PHONY: install
install:
	npm ci

# Build the service
.PHONY: build
build:
	npm run build

# Start the service locally
.PHONY: start
start:
	npm run dev

# Run all tests
.PHONY: test
test:
	npm test

# Run unit tests
.PHONY: test-unit
test-unit:
	npm run test:unit

# Run integration tests
.PHONY: test-int
test-int:
	npm run test:integration

# Run tests with coverage
.PHONY: coverage
coverage:
	npm run test:coverage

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

# Clean build artifacts
.PHONY: clean
clean:
	rm -rf dist/
	rm -rf coverage/
	rm -rf node_modules/