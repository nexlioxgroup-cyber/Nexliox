# Makefile for Community & Live Service

# Variables
SERVICE_NAME = community-live-service
DOCKER_IMAGE = nexliox/$(SERVICE_NAME)
DOCKER_TAG = latest

# Default target
.PHONY: help
help: ## Display this help message
	@echo "Available commands:"
	@echo "  build        - Build the TypeScript application"
	@echo "  start        - Start the application in production mode"
	@echo "  dev          - Start the application in development mode"
	@echo "  test         - Run all tests"
	@echo "  test-unit    - Run unit tests"
	@echo "  test-int     - Run integration tests"
	@echo "  lint         - Run ESLint"
	@echo "  format       - Format code with Prettier"
	@echo "  docker-build - Build Docker image"
	@echo "  docker-run   - Run Docker container"
	@echo "  clean        - Clean build artifacts"
	@echo "  install      - Install dependencies"
	@echo ""
	@echo "Use 'make <target>' to run a command."

# Build the application
.PHONY: build
build: ## Build the TypeScript application
	npm run build

# Start the application in production mode
.PHONY: start
start: ## Start the application in production mode
	npm start

# Start the application in development mode
.PHONY: dev
dev: ## Start the application in development mode
	npm run dev

# Run all tests
.PHONY: test
test: ## Run all tests
	npm test

# Run unit tests
.PHONY: test-unit
test-unit: ## Run unit tests
	npm run test:unit

# Run integration tests
.PHONY: test-int
test-int: ## Run integration tests
	npm run test:integration

# Run ESLint
.PHONY: lint
lint: ## Run ESLint
	npm run lint

# Format code with Prettier
.PHONY: format
format: ## Format code with Prettier
	npm run format

# Build Docker image
.PHONY: docker-build
docker-build: ## Build Docker image
	docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .

# Run Docker container
.PHONY: docker-run
docker-run: ## Run Docker container
	docker run -p 8080:8080 $(DOCKER_IMAGE):$(DOCKER_TAG)

# Clean build artifacts
.PHONY: clean
clean: ## Clean build artifacts
	rm -rf dist
	rm -rf node_modules
	rm -rf coverage

# Install dependencies
.PHONY: install
install: ## Install dependencies
	npm install

# Healthcheck script
.PHONY: healthcheck
healthcheck: ## Run healthcheck
	node healthcheck.js