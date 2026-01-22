# Makefile for E-Commerce Service

# Variables
SERVICE_NAME = ecommerce-service
DOCKER_IMAGE = nexliox/$(SERVICE_NAME)
VERSION ?= latest

# Install dependencies
install:
	npm install

# Build the service
build:
	npm run build

# Run the service in development mode
dev:
	npm run dev

# Run the service in production mode
start:
	npm start

# Run tests
test:
	npm test

# Run tests with coverage
test-coverage:
	npm run test -- --coverage

# Run linter
lint:
	npm run lint

# Build Docker image
docker-build:
	docker build -t $(DOCKER_IMAGE):$(VERSION) .

# Run Docker container
docker-run:
	docker run -p 3000:3000 $(DOCKER_IMAGE):$(VERSION)

# Run database migrations
migrate:
	npm run migrate up

# Clean build artifacts
clean:
	rm -rf dist coverage

# Help
help:
	@echo "Available targets:"
	@echo "  install        - Install dependencies"
	@echo "  build          - Build the service"
	@echo "  dev            - Run the service in development mode"
	@echo "  start          - Run the service in production mode"
	@echo "  test           - Run tests"
	@echo "  test-coverage  - Run tests with coverage"
	@echo "  lint           - Run linter"
	@echo "  docker-build   - Build Docker image"
	@echo "  docker-run     - Run Docker container"
	@echo "  migrate        - Run database migrations"
	@echo "  clean          - Clean build artifacts"
	@echo "  help           - Show this help"

.PHONY: install build dev start test test-coverage lint docker-build docker-run migrate clean help