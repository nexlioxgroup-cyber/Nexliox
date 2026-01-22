# Makefile for Payments Orchestration Service

# Variables
SERVICE_NAME = payments-orchestration-service
DOCKER_IMAGE = nexliox/$(SERVICE_NAME)
DOCKER_TAG = latest

# Default target
.PHONY: help
help:
	@echo "Payments Orchestration Service Makefile"
	@echo "=========================="
	@echo "Available commands:"
	@echo "  dev          - Start development server"
	@echo "  build        - Build the service"
	@echo "  start        - Start the built service"
	@echo "  test         - Run all tests"
	@echo "  test-unit    - Run unit tests"
	@echo "  test-int     - Run integration tests"
	@echo "  test-contract - Run contract tests"
	@echo "  test-e2e     - Run end-to-end tests"
	@echo "  test-load    - Run load tests"
	@echo "  lint         - Run linter"
	@echo "  format       - Format code"
	@echo "  validate     - Validate implementation"
	@echo "  migrate      - Run database migrations"
	@echo "  seed         - Seed database with test data"
	@echo "  docker-build - Build Docker image"
	@echo "  docker-run   - Run Docker container"
	@echo "  clean        - Clean build artifacts"

# Development
.PHONY: dev
dev:
	npm run dev

# Build
.PHONY: build
build:
	npm run build

# Start
.PHONY: start
start:
	npm start

# Testing
.PHONY: test
test:
	npm test

.PHONY: test-unit
test-unit:
	npm run test:unit

.PHONY: test-int
test-int:
	npm run test:integration

.PHONY: test-contract
test-contract:
	npm run test:contract

.PHONY: test-e2e
test-e2e:
	npm run test:e2e

.PHONY: test-load
test-load:
	npm run test:load

# Code quality
.PHONY: lint
lint:
	npm run lint

.PHONY: format
format:
	npm run format

# Validation and database
.PHONY: validate
validate:
	npm run validate

.PHONY: migrate
migrate:
	npm run migrate

.PHONY: seed
seed:
	npm run seed

# Docker
.PHONY: docker-build
docker-build:
	docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .

.PHONY: docker-run
docker-run:
	docker run -p 3000:3000 $(DOCKER_IMAGE):$(DOCKER_TAG)

# Clean
.PHONY: clean
clean:
	rm -rf dist node_modules

# Install dependencies
.PHONY: install
install:
	npm install

# Install dependencies for production
.PHONY: install-prod
install-prod:
	npm ci --only=production