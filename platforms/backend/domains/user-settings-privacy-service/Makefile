# Makefile for User Settings & Privacy Service

# Variables
SERVICE_NAME := user-settings-privacy-service
DOCKER_IMAGE := nexliox/$(SERVICE_NAME)
DOCKER_TAG ?= latest

# Colors
RED := \033[0;31m
GREEN := \033[0;32m
YELLOW := \033[0;33m
NC := \033[0m # No Color

# Help
.PHONY: help
help: ## Display this help
	@awk 'BEGIN {FS = ":.*##"; printf "${YELLOW}Usage:${NC}\n  make ${GREEN}<target>${NC}\n\n${YELLOW}Targets:${NC}\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  ${GREEN}%-15s${NC} %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

# Development
.PHONY: dev
dev: ## Start development server
	npm run dev

.PHONY: build
build: ## Build the application
	npm run build

.PHONY: start
start: ## Start the built application
	npm start

# Testing
.PHONY: test
test: ## Run unit tests
	npm test

.PHONY: test-watch
test-watch: ## Run unit tests in watch mode
	npm run test:watch

.PHONY: test-coverage
test-coverage: ## Run tests with coverage
	npm run test:coverage

# Linting and Formatting
.PHONY: lint
lint: ## Lint the code
	npm run lint

.PHONY: lint-fix
lint-fix: ## Fix linting issues
	npm run lint:fix

.PHONY: format
format: ## Format the code
	npm run format

# Database
.PHONY: migrate
migrate: ## Run database migrations
	npm run migrate

.PHONY: seed
seed: ## Seed the database
	npm run seed

# Docker
.PHONY: docker-build
docker-build: ## Build Docker image
	docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .

.PHONY: docker-run
docker-run: ## Run Docker container
	docker run -p 8080:8080 $(DOCKER_IMAGE):$(DOCKER_TAG)

.PHONY: docker-push
docker-push: ## Push Docker image
	docker push $(DOCKER_IMAGE):$(DOCKER_TAG)

# Cleanup
.PHONY: clean
clean: ## Clean build artifacts
	rm -rf dist node_modules

.PHONY: clean-docker
clean-docker: ## Remove Docker images
	docker rmi $(DOCKER_IMAGE):$(DOCKER_TAG) || true

# Validation
.PHONY: validate
validate: lint test-coverage ## Run validation checks

.PHONY: smoke-test
smoke-test: ## Run smoke tests
	@echo "Running smoke tests..."
	curl -f http://localhost:8080/health || exit 1
	@echo "${GREEN}Smoke tests passed!${NC}"