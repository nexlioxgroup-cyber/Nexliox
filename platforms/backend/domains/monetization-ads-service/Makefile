# Makefile for Monetization & Ads Service

# Variables
SERVICE_NAME = monetization-ads-service
PORT = 3000

# Default target
.PHONY: help
help:
	@echo "Monetization & Ads Service Makefile"
	@echo "Available commands:"
	@echo "  dev              - Start development server"
	@echo "  build            - Build the service"
	@echo "  start            - Start the built service"
	@echo "  test             - Run tests"
	@echo "  test-watch       - Run tests in watch mode"
	@echo "  lint             - Run linter"
	@echo "  migrate          - Run database migrations"
	@echo "  validate-config  - Validate configuration"
	@echo "  validate-impl    - Validate implementation"
	@echo "  clean            - Clean build artifacts"
	@echo "  docker-build     - Build Docker image"
	@echo "  docker-run       - Run Docker container"
	@echo "  smoke-test       - Run smoke tests"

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

.PHONY: test-watch
test-watch:
	npm run test:watch

# Linting
.PHONY: lint
lint:
	npm run lint

# Database migrations
.PHONY: migrate
migrate:
	npm run migrate

# Validation
.PHONY: validate-config
validate-config:
	npm run validate-config

.PHONY: validate-impl
validate-impl:
	npm run validate-implementation

# Cleanup
.PHONY: clean
clean:
	rm -rf dist/
	rm -rf node_modules/

# Docker
.PHONY: docker-build
docker-build:
	docker build -t nexliox/$(SERVICE_NAME):latest .

.PHONY: docker-run
docker-run:
	docker run -p $(PORT):$(PORT) --env-file .env nexliox/$(SERVICE_NAME):latest

# Smoke tests
.PHONY: smoke-test
smoke-test:
	@echo "Running smoke tests..."
	curl -f http://localhost:$(PORT)/health || exit 1
	@echo "Smoke tests passed!"

# Install dependencies
.PHONY: install
install:
	npm install

# Install dependencies with clean slate
.PHONY: reinstall
reinstall:
	rm -rf node_modules/
	npm install